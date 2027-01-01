from fastapi import APIRouter, Depends, Request, Response, status
from sqlalchemy.orm import Session
from app.config import (
    ACCESS_TOKEN_EXPIRE_MINUTES,
    COOKIE_SAMESITE,
    COOKIE_SECURE,
    REFRESH_TOKEN_EXPIRE_DAYS,
)
from app.core.deps import get_current_auth
from app.core.security import check_rate_limit
from app.database import get_db
from app.models import User
from app.schemas.api import (
    AccountDeleteRequest,
    ChangePasswordRequest,
    LoginRequest,
    MfaVerifyRequest,
    PasswordResetConfirmRequest,
    PasswordResetRequest,
    RegisterRequest,
)
from app.services import auth_service

router = APIRouter(prefix="/auth", tags=["auth"])

def _set_auth_cookies(response: Response, access_token: str, refresh_token: str) -> None:
    response.set_cookie(
        key="nivora_access",
        value=access_token,
        httponly=True,
        secure=COOKIE_SECURE,
        samesite=COOKIE_SAMESITE,
        max_age=ACCESS_TOKEN_EXPIRE_MINUTES * 60,
        path="/",
    )
    response.set_cookie(
        key="nivora_refresh",
        value=refresh_token,
        httponly=True,
        secure=COOKIE_SECURE,
        samesite=COOKIE_SAMESITE,
        max_age=REFRESH_TOKEN_EXPIRE_DAYS * 86400,
        path="/",
    )

def _clear_auth_cookies(response: Response) -> None:
    response.delete_cookie("nivora_access", path="/", secure=COOKIE_SECURE, samesite=COOKIE_SAMESITE)
    response.delete_cookie("nivora_refresh", path="/", secure=COOKIE_SECURE, samesite=COOKIE_SAMESITE)

@router.post("/register", status_code=status.HTTP_201_CREATED)
def register(
    payload: RegisterRequest,
    request: Request,
    response: Response,
    db: Session = Depends(get_db),
):
    ip = request.client.host if request.client else ""
    check_rate_limit(f"register:{ip}", limit=10, window_seconds=60)
    ua = request.headers.get("user-agent", "")
    result = auth_service.register_user(db, payload.name, payload.email, payload.password, ua, ip)
    _set_auth_cookies(response, result["token"], result["refreshToken"])
    return {"token": result["token"], "user": result["user"]}

@router.post("/login")
def login(
    payload: LoginRequest,
    request: Request,
    response: Response,
    db: Session = Depends(get_db),
):
    ip = request.client.host if request.client else ""
    check_rate_limit(f"login:{ip}", limit=15, window_seconds=60)
    ua = request.headers.get("user-agent", "")
    result = auth_service.login_user(db, payload.email, payload.password, ua, ip, payload.mfaCode)
    _set_auth_cookies(response, result["token"], result["refreshToken"])
    return {"token": result["token"], "user": result["user"]}

@router.post("/refresh")
def refresh(request: Request, response: Response, db: Session = Depends(get_db)):
    ip = request.client.host if request.client else ""
    raw_refresh = request.cookies.get("nivora_refresh", "")
    result = auth_service.refresh_session(db, raw_refresh, ip)
    _set_auth_cookies(response, result["token"], result["refreshToken"])
    return {"token": result["token"], "user": result["user"]}

@router.post("/logout")
def logout(
    request: Request,
    response: Response,
    auth_ctx: tuple[User, int | None] = Depends(get_current_auth),
    db: Session = Depends(get_db),
):
    user, sid = auth_ctx
    ip = request.client.host if request.client else ""
    if sid is not None:
        auth_service.revoke_session(db, user.id, sid, ip)
    _clear_auth_cookies(response)
    return {"status": "logged_out"}

@router.get("/me")
def me(auth_ctx: tuple[User, int | None] = Depends(get_current_auth)):
    user, _ = auth_ctx
    return {"id": user.id, "name": user.name, "email": user.email, "mfaEnabled": user.mfa_enabled}

@router.post("/mfa/setup")
def mfa_setup(
    auth_ctx: tuple[User, int | None] = Depends(get_current_auth),
    db: Session = Depends(get_db),
):
    user, _ = auth_ctx
    return auth_service.setup_mfa(db, user)

@router.post("/mfa/enable")
def mfa_enable(
    payload: MfaVerifyRequest,
    request: Request,
    auth_ctx: tuple[User, int | None] = Depends(get_current_auth),
    db: Session = Depends(get_db),
):
    user, _ = auth_ctx
    ip = request.client.host if request.client else ""
    auth_service.enable_mfa(db, user, payload.code, ip)
    return {"mfaEnabled": True}

@router.post("/mfa/disable")
def mfa_disable(
    payload: MfaVerifyRequest,
    request: Request,
    auth_ctx: tuple[User, int | None] = Depends(get_current_auth),
    db: Session = Depends(get_db),
):
    user, _ = auth_ctx
    ip = request.client.host if request.client else ""
    auth_service.disable_mfa(db, user, payload.code, ip)
    return {"mfaEnabled": False}

@router.get("/audit-logs")
def audit_logs(
    auth_ctx: tuple[User, int | None] = Depends(get_current_auth),
    db: Session = Depends(get_db),
):
    user, _ = auth_ctx
    return auth_service.list_audit_logs(db, user.id)

@router.delete("/account")
def delete_account(
    payload: AccountDeleteRequest,
    response: Response,
    auth_ctx: tuple[User, int | None] = Depends(get_current_auth),
    db: Session = Depends(get_db),
):
    user, _ = auth_ctx
    auth_service.delete_user_account(db, user, payload.password)
    _clear_auth_cookies(response)
    return {"status": "account_deleted"}

@router.get("/sessions")
def list_sessions(
    auth_ctx: tuple[User, int | None] = Depends(get_current_auth),
    db: Session = Depends(get_db),
):
    user, sid = auth_ctx
    return auth_service.list_active_sessions(db, user.id, sid)

@router.delete("/sessions/{session_id}")
def revoke_session_by_id(
    session_id: int,
    request: Request,
    auth_ctx: tuple[User, int | None] = Depends(get_current_auth),
    db: Session = Depends(get_db),
):
    user, _ = auth_ctx
    ip = request.client.host if request.client else ""
    auth_service.revoke_session(db, user.id, session_id, ip)
    return {"revoked": session_id}

@router.post("/change-password")
def change_password(
    payload: ChangePasswordRequest,
    request: Request,
    auth_ctx: tuple[User, int | None] = Depends(get_current_auth),
    db: Session = Depends(get_db),
):
    user, sid = auth_ctx
    ip = request.client.host if request.client else ""
    auth_service.change_password(db, user, payload.currentPassword, payload.newPassword, sid, ip)
    return {"status": "password_updated"}

@router.post("/password-reset/request")
def request_password_reset(
    payload: PasswordResetRequest,
    request: Request,
    db: Session = Depends(get_db),
):
    ip = request.client.host if request.client else ""
    check_rate_limit(f"reset:{ip}", limit=5, window_seconds=60)
    auth_service.create_password_reset(db, payload.email, ip)
    return {"status": "If the account exists, a reset link has been issued."}

@router.post("/password-reset/confirm")
def confirm_password_reset(
    payload: PasswordResetConfirmRequest,
    request: Request,
    db: Session = Depends(get_db),
):
    ip = request.client.host if request.client else ""
    auth_service.confirm_password_reset(db, payload.token, payload.newPassword, ip)
    return {"status": "password_reset_complete"}
