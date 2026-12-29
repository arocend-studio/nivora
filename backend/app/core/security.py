import base64
import hashlib
import hmac
import secrets
import struct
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

def generate_totp_secret() -> str:
    return base64.b32encode(secrets.token_bytes(20)).decode("ascii").rstrip("=")

def get_totp_uri(secret: str, email: str, issuer: str = "Nivora") -> str:
    return f"otpauth://totp/{issuer}:{email}?secret={secret}&issuer={issuer}&digits=6&period=30"

def _totp_at(secret: str, counter: int) -> str:
    padded = secret + "=" * ((8 - len(secret) % 8) % 8)
    key = base64.b32decode(padded, casefold=True)
    msg = struct.pack(">Q", counter)
    digest = hmac.new(key, msg, hashlib.sha1).digest()
    offset = digest[-1] & 0x0F
    code = (struct.unpack(">I", digest[offset : offset + 4])[0] & 0x7FFFFFFF) % 1000000
    return f"{code:06d}"

def verify_totp(secret: str, code: str, window: int = 1) -> bool:
    clean = code.strip().replace(" ", "")
    if not clean.isdigit() or len(clean) != 6:
        return False
    now_step = int(time.time() // 30)
    return any(
        hmac.compare_digest(_totp_at(secret, now_step + offset), clean)
        for offset in range(-window, window + 1)
    )
