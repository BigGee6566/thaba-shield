"""Authentication endpoints: login, refresh, logout, /me."""
import uuid
from datetime import datetime, timezone, timedelta

from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, update

from config import settings
from core.dependencies import get_current_user, oauth2_scheme
from core.rate_limiter import limiter
from core.security import (
    hash_password, verify_password,
    create_access_token, create_refresh_token, decode_token,
    revoke_jti, is_jti_revoked, blocklist_size,
)
from database import get_db, AsyncSessionLocal
from models.audit_log import AuditLog
from models.user import User
from schemas.auth import LoginRequest, RefreshRequest, TokenPair
from schemas.user import UserRead

router = APIRouter()

_INVALID_CREDS = HTTPException(
    status_code=status.HTTP_401_UNAUTHORIZED,
    detail="Invalid credentials.",
)
_MAX_FAILURES    = 20
_LOCKOUT_MINUTES = 2


async def _write_audit(action: str, actor_email: str, ip: str | None, status_code: int) -> None:
    """Write a targeted audit row for auth events (login_success / login_failed)."""
    try:
        async with AsyncSessionLocal() as db:
            db.add(AuditLog(
                actor_email=actor_email,
                action=action,
                target_type="auth",
                ip_address=ip,
                status_code=status_code,
            ))
            await db.commit()
    except Exception as exc:
        print(f"[audit] WARNING: failed to write auth audit log: {exc}")


@router.post("/login", response_model=TokenPair)
@limiter.limit(f"{settings.RATE_AUTH}/minute")
async def login(
    request: Request,
    body: LoginRequest,
    db: AsyncSession = Depends(get_db),
):
    ip = request.client.host if request.client else None
    result = await db.execute(select(User).where(User.email == body.email))
    user: User | None = result.scalar_one_or_none()

    # Always run verify to prevent timing attacks even when user is not found
    if user is None:
        verify_password("dummy", hash_password("dummy"))
        await _write_audit("login_failed", body.email, ip, 401)
        raise _INVALID_CREDS

    # Lockout check
    if user.locked_until and user.locked_until > datetime.now(timezone.utc):
        await _write_audit("login_locked", user.email, ip, 429)
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Account temporarily locked. Try again later.",
        )

    if not verify_password(body.password, user.hashed_password):
        new_failures = user.failed_attempts + 1
        updates: dict = {"failed_attempts": new_failures}
        if new_failures >= _MAX_FAILURES:
            updates["locked_until"] = datetime.now(timezone.utc) + timedelta(minutes=_LOCKOUT_MINUTES)
        await db.execute(update(User).where(User.id == user.id).values(**updates))
        await db.commit()
        await _write_audit("login_failed", user.email, ip, 401)
        raise _INVALID_CREDS

    # Successful login: reset failure counter, issue tokens
    jti = str(uuid.uuid4())
    await db.execute(
        update(User).where(User.id == user.id).values(failed_attempts=0, locked_until=None)
    )
    await db.commit()

    access  = create_access_token(user.id, user.role)
    refresh = create_refresh_token(user.id, jti)
    await _write_audit("login_success", user.email, ip, 200)
    return TokenPair(access_token=access, refresh_token=refresh)


@router.post("/refresh", response_model=TokenPair)
@limiter.limit("10/minute")
async def refresh_token(
    request: Request,
    body: RefreshRequest,
    db: AsyncSession = Depends(get_db),
):
    try:
        payload = decode_token(body.refresh_token)
    except ValueError:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid refresh token.")

    if payload.get("type") != "refresh":
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token type.")

    jti = payload.get("jti", "")
    if is_jti_revoked(jti):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token has been revoked. Please log in again.",
        )

    user_id = uuid.UUID(payload["sub"])
    result = await db.execute(select(User).where(User.id == user_id))
    user: User | None = result.scalar_one_or_none()

    if user is None or not user.is_active:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid refresh token.")

    new_jti = str(uuid.uuid4())
    # Revoke the old JTI so it cannot be replayed
    revoke_jti(jti)

    access  = create_access_token(user.id, user.role)
    refresh = create_refresh_token(user.id, new_jti)
    return TokenPair(access_token=access, refresh_token=refresh)


@router.post("/logout", status_code=status.HTTP_204_NO_CONTENT)
@limiter.limit("20/minute")
async def logout(
    request: Request,
    body: RefreshRequest,
    current_user: User = Depends(get_current_user),
):
    """Revoke the supplied refresh token. Client must also discard the access token."""
    try:
        payload = decode_token(body.refresh_token)
        jti = payload.get("jti")
        if jti:
            revoke_jti(jti)
    except ValueError:
        pass  # malformed token on logout — still succeed (client is logging out)
    return None


@router.get("/me", response_model=UserRead)
@limiter.limit("30/minute")
async def me(
    request: Request,
    current_user: User = Depends(get_current_user),
):
    return current_user
