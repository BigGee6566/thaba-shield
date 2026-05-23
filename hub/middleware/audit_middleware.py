"""Audit middleware — writes to audit_log after every mutating request.

Auth routes (POST /api/auth/login, /refresh, /logout) write their own
targeted audit rows with action=login_success/login_failed/login_locked
and include actor_email directly. The middleware skips those paths to
avoid duplicate rows.
"""
import uuid

from starlette.middleware.base import BaseHTTPMiddleware
from starlette.requests import Request
from starlette.responses import Response

from database import AsyncSessionLocal
from models.audit_log import AuditLog

_MUTATING = {"POST", "PUT", "PATCH", "DELETE"}
# Auth router writes its own audit rows with full context
_SKIP_PATHS = {"/api/auth/login", "/api/auth/refresh", "/api/auth/logout"}


class AuditMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next) -> Response:
        response = await call_next(request)

        if request.method not in _MUTATING:
            return response

        # Auth routes handle their own audit rows
        if request.url.path in _SKIP_PATHS:
            return response

        actor_id    = None
        actor_email = None
        try:
            from core.security import decode_token
            from sqlalchemy import select
            from models.user import User

            auth = request.headers.get("Authorization", "")
            if auth.startswith("Bearer "):
                token = auth.split(" ", 1)[1]
                payload = decode_token(token)
                actor_id = uuid.UUID(payload["sub"])

                # Fetch email for the audit row (best-effort)
                async with AsyncSessionLocal() as db:
                    result = await db.execute(select(User.email).where(User.id == actor_id))
                    row = result.first()
                    if row:
                        actor_email = row[0]
        except Exception:
            pass  # audit failure must never break the request

        action  = _derive_action(request.method, request.url.path)
        ip      = request.client.host if request.client else None

        try:
            async with AsyncSessionLocal() as db:
                db.add(AuditLog(
                    actor_id=actor_id,
                    actor_email=actor_email,
                    action=action,
                    target_type=_derive_target_type(request.url.path),
                    target_id=None,
                    ip_address=ip,
                    status_code=response.status_code,
                ))
                await db.commit()
        except Exception as exc:
            print(f"[audit] WARNING: failed to write audit log: {exc}")

        return response


def _derive_action(method: str, path: str) -> str:
    verb    = {"POST": "create", "PUT": "update", "PATCH": "update", "DELETE": "delete"}.get(method, method.lower())
    segment = path.strip("/").split("/")[-1]
    return f"{verb}_{segment}"


def _derive_target_type(path: str) -> str | None:
    parts = path.strip("/").split("/")
    if "documents" in parts: return "document"
    if "users"     in parts: return "user"
    if "devices"   in parts: return "device"
    if "events"    in parts: return "event"
    if "auth"      in parts: return "auth"
    return None
