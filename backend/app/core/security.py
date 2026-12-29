import hashlib
import secrets
import time
from collections import defaultdict
from datetime import datetime, timedelta, timezone
import bcrypt
import jwt
from argon2 import PasswordHasher
from argon2.exceptions import VerifyMismatchError
from fastapi import HTTPException, status
from app.config import ACCESS_TOKEN_EXPIRE_MINUTES, JWT_ALGORITHM, JWT_SECRET

_argon2 = PasswordHasher()
_rate_buckets: dict[str, list[float]] = defaultdict(list)

def hash_password(password: str) -> str:
    """Hash password using Argon2id."""
    return _argon2.hash(password)

def verify_password(password: str, password_hash: str) -> bool:
    """Verify Argon2id hash with fallback for legacy bcrypt hashes."""
    if password_hash.startswith("$argon2"):
        try:
            return _argon2.verify(password_hash, password)
        except VerifyMismatchError:
            return False
    return bcrypt.checkpw(password.encode("utf-8"), password_hash.encode("utf-8"))

def needs_rehash(password_hash: str) -> bool:
    if not password_hash.startswith("$argon2"):
        return True
    return _argon2.check_needs_rehash(password_hash)

def hash_token(raw_token: str) -> str:
    return hashlib.sha256(raw_token.encode("utf-8")).hexdigest()

def generate_opaque_token() -> str:
    return secrets.token_urlsafe(48)

def create_access_token(user_id: int, session_id: int | None = None) -> str:
    expire = datetime.now(timezone.utc) + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    payload = {"sub": str(user_id), "exp": expire}
    if session_id is not None:
        payload["sid"] = session_id
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)

def decode_access_token(token: str) -> dict:
    try:
        return jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired authentication token",
        )

def check_rate_limit(key: str, limit: int = 10, window_seconds: int = 60) -> None:
    now = time.monotonic()
    cutoff = now - window_seconds
    bucket = [t for t in _rate_buckets[key] if t > cutoff]
    if len(bucket) >= limit:
        _rate_buckets[key] = bucket
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Too many requests. Please try again shortly.",
        )
    bucket.append(now)
    _rate_buckets[key] = bucket
