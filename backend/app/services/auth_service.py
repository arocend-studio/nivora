import json
import shutil
from datetime import datetime, timedelta, timezone
from fastapi import HTTPException, status
from sqlalchemy.orm import Session
from app.config import REFRESH_TOKEN_EXPIRE_DAYS, RESET_TOKEN_EXPIRE_MINUTES
from app.core.security import (
    create_access_token,
    generate_opaque_token,
    generate_totp_secret,
    get_totp_uri,
    hash_password,
    hash_token,
    needs_rehash,
    verify_password,
    verify_totp,
)
from app.models import AuditLog, IdentityPair, PasswordResetToken, User, UserSession
from app.services.audit_service import record_audit
from app.services.wealth_service import PRIVATE_DOCS_ROOT

def _create_session_tokens(
    db: Session,
    user: User,
    user_agent: str = "",
    ip_address: str = "",
) -> tuple[str, str, UserSession]:
    raw_refresh = generate_opaque_token()
    session = UserSession(
        user_id=user.id,
        token_hash=hash_token(raw_refresh),
        user_agent=user_agent[:255],
        ip_address=ip_address[:64],
        expires_at=datetime.now(timezone.utc) + timedelta(days=REFRESH_TOKEN_EXPIRE_DAYS),
    )
    db.add(session)
    db.flush()
    access_token = create_access_token(user.id, session.id)
    return access_token, raw_refresh, session

def register_user(
    db: Session,
    name: str,
    email: str,
    password: str,
    user_agent: str = "",
    ip_address: str = "",
) -> dict:
    norm_email = email.lower().strip()
    if db.query(User).filter(User.email == norm_email).first():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Unable to register with this email address",
        )

    user = User(
        name=name.strip(),
        email=norm_email,
        password_hash=hash_password(password),
    )
    db.add(user)
    db.flush()

    db.add_all(
        [
            IdentityPair(
                user_id=user.id,
                pair_key="legal",
                name="Legal & Formal",
                short_label="Legal Pair",
                description="Banking, Govt IDs, Property deeds, Tax & Official filings",
            ),
            IdentityPair(
                user_id=user.id,
                pair_key="casual",
                name="Casual & Personal",
                short_label="Casual Pair",
                description="Social media, GitHub, LinkedIn, Games, Promos & Subscriptions",
            ),
        ]
    )

    access_token, raw_refresh, _ = _create_session_tokens(db, user, user_agent, ip_address)
    record_audit(db, user.id, "auth.register", "user", str(user.id), ip_address)
    db.commit()
    db.refresh(user)

    return {
        "token": access_token,
        "refreshToken": raw_refresh,
        "user": {"id": user.id, "name": user.name, "email": user.email},
    }

def login_user(
    db: Session,
    email: str,
    password: str,
    user_agent: str = "",
    ip_address: str = "",
    mfa_code: str | None = None,
) -> dict:
    norm_email = email.lower().strip()
    user = db.query(User).filter(User.email == norm_email).first()
    if not user or not verify_password(password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
        )

    if user.mfa_enabled:
        if not mfa_code:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="MFA_REQUIRED")
        valid_totp = bool(user.mfa_secret and verify_totp(user.mfa_secret, mfa_code))
        if not valid_totp:
            codes = json.loads(user.recovery_codes_json or "[]")
            code_hash = hash_token(mfa_code.strip())
            if code_hash in codes:
                codes.remove(code_hash)
                user.recovery_codes_json = json.dumps(codes)
            else:
                raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid MFA code")

    if needs_rehash(user.password_hash):
        user.password_hash = hash_password(password)

    access_token, raw_refresh, _ = _create_session_tokens(db, user, user_agent, ip_address)
    record_audit(db, user.id, "auth.login", "user", str(user.id), ip_address)
    db.commit()

    return {
        "token": access_token,
        "refreshToken": raw_refresh,
        "user": {"id": user.id, "name": user.name, "email": user.email},
    }

def refresh_session(db: Session, raw_refresh: str, ip_address: str = "") -> dict:
    if not raw_refresh:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Missing refresh token")

    token_digest = hash_token(raw_refresh)
    session = db.query(UserSession).filter(UserSession.token_hash == token_digest).first()
    if not session or session.revoked_at is not None:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid session")

    exp = session.expires_at
    if exp.tzinfo is None:
        exp = exp.replace(tzinfo=timezone.utc)
    if exp < datetime.now(timezone.utc):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Session expired")

    user = db.query(User).filter(User.id == session.user_id).first()
    if not user:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User not found")

    new_refresh = generate_opaque_token()
    session.token_hash = hash_token(new_refresh)
    session.expires_at = datetime.now(timezone.utc) + timedelta(days=REFRESH_TOKEN_EXPIRE_DAYS)
    access_token = create_access_token(user.id, session.id)
    record_audit(db, user.id, "auth.refresh", "session", str(session.id), ip_address)
    db.commit()

    return {
        "token": access_token,
        "refreshToken": new_refresh,
        "user": {"id": user.id, "name": user.name, "email": user.email},
    }

def revoke_session(db: Session, user_id: int, session_id: int, ip_address: str = "") -> None:
    session = (
        db.query(UserSession)
        .filter(UserSession.id == session_id, UserSession.user_id == user_id)
        .first()
    )
    if not session:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Session not found")
    session.revoked_at = datetime.now(timezone.utc)
    record_audit(db, user_id, "auth.session_revoked", "session", str(session_id), ip_address)
    db.commit()

def list_active_sessions(db: Session, user_id: int, current_sid: int | None) -> list[dict]:
    now = datetime.now(timezone.utc)
    rows = (
        db.query(UserSession)
        .filter(UserSession.user_id == user_id, UserSession.revoked_at.is_(None))
        .order_by(UserSession.created_at.desc())
        .all()
    )
    result = []
    for s in rows:
        exp = s.expires_at if s.expires_at.tzinfo else s.expires_at.replace(tzinfo=timezone.utc)
        if exp > now:
            result.append(
                {
                    "id": s.id,
                    "userAgent": s.user_agent,
                    "ipAddress": s.ip_address,
                    "createdAt": s.created_at.isoformat(),
                    "current": s.id == current_sid,
                }
            )
    return result

def change_password(
    db: Session,
    user: User,
    current_password: str,
    new_password: str,
    current_sid: int | None,
    ip_address: str = "",
) -> None:
    if not verify_password(current_password, user.password_hash):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Current password is incorrect")

    user.password_hash = hash_password(new_password)
    now = datetime.now(timezone.utc)
    db.query(UserSession).filter(
        UserSession.user_id == user.id,
        UserSession.id != current_sid,
        UserSession.revoked_at.is_(None),
    ).update({"revoked_at": now})
    record_audit(db, user.id, "auth.password_changed", "user", str(user.id), ip_address)
    db.commit()

def create_password_reset(db: Session, email: str, ip_address: str = "") -> str | None:
    norm_email = email.lower().strip()
    user = db.query(User).filter(User.email == norm_email).first()
    if not user:
        return None
    raw_token = generate_opaque_token()
    reset = PasswordResetToken(
        user_id=user.id,
        token_hash=hash_token(raw_token),
        expires_at=datetime.now(timezone.utc) + timedelta(minutes=RESET_TOKEN_EXPIRE_MINUTES),
    )
    db.add(reset)
    record_audit(db, user.id, "auth.reset_requested", "user", str(user.id), ip_address)
    db.commit()
    return raw_token

def confirm_password_reset(db: Session, raw_token: str, new_password: str, ip_address: str = "") -> None:
    digest = hash_token(raw_token)
    reset = db.query(PasswordResetToken).filter(PasswordResetToken.token_hash == digest).first()
    if not reset or reset.used_at is not None:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid or used reset token")

    exp = reset.expires_at if reset.expires_at.tzinfo else reset.expires_at.replace(tzinfo=timezone.utc)
    if exp < datetime.now(timezone.utc):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Reset token has expired")

    user = db.query(User).filter(User.id == reset.user_id).first()
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")

    now = datetime.now(timezone.utc)
    reset.used_at = now
    user.password_hash = hash_password(new_password)
    db.query(UserSession).filter(UserSession.user_id == user.id, UserSession.revoked_at.is_(None)).update(
        {"revoked_at": now}
    )
    record_audit(db, user.id, "auth.reset_confirmed", "user", str(user.id), ip_address)
    db.commit()

def setup_mfa(db: Session, user: User) -> dict:
    secret = generate_totp_secret()
    raw_codes = [generate_opaque_token()[:10].upper() for _ in range(6)]
    user.mfa_secret = secret
    user.recovery_codes_json = json.dumps([hash_token(c) for c in raw_codes])
    db.commit()
    return {
        "secret": secret,
        "otpauthUri": get_totp_uri(secret, user.email),
        "recoveryCodes": raw_codes,
    }

def enable_mfa(db: Session, user: User, code: str, ip_address: str = "") -> None:
    if not user.mfa_secret or not verify_totp(user.mfa_secret, code):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid TOTP code")
    user.mfa_enabled = True
    record_audit(db, user.id, "auth.mfa_enabled", "user", str(user.id), ip_address)
    db.commit()

def disable_mfa(db: Session, user: User, code: str, ip_address: str = "") -> None:
    if user.mfa_enabled and user.mfa_secret and not verify_totp(user.mfa_secret, code):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid TOTP code")
    user.mfa_enabled = False
    user.mfa_secret = None
    user.recovery_codes_json = "[]"
    record_audit(db, user.id, "auth.mfa_disabled", "user", str(user.id), ip_address)
    db.commit()

def list_audit_logs(db: Session, user_id: int) -> list[dict]:
    rows = (
        db.query(AuditLog)
        .filter(AuditLog.user_id == user_id)
        .order_by(AuditLog.id.desc())
        .limit(25)
        .all()
    )
    return [
        {
            "id": r.id,
            "action": r.action,
            "resourceType": r.resource_type,
            "ipAddress": r.ip_address,
            "createdAt": r.created_at.isoformat(),
        }
        for r in rows
    ]

def delete_user_account(db: Session, user: User, password: str) -> None:
    if not verify_password(password, user.password_hash):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Incorrect password")
    user_docs = PRIVATE_DOCS_ROOT / str(user.id)
    if user_docs.exists():
        shutil.rmtree(user_docs, ignore_errors=True)
    db.delete(user)
    db.commit()
