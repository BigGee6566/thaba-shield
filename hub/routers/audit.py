"""Audit log — admin-only read access."""
import uuid

from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from core.dependencies import require_admin
from core.rate_limiter import limiter
from database import get_db
from models.audit_log import AuditLog
from models.user import User
from schemas.audit_log import AuditLogRead

router = APIRouter()


@router.get("", response_model=list[AuditLogRead])
@limiter.limit("20/minute")
async def list_audit_log(
    request: Request,
    limit: int = 50,
    offset: int = 0,
    db: AsyncSession = Depends(get_db),
    _admin: User = Depends(require_admin),
):
    result = await db.execute(
        select(AuditLog)
        .order_by(AuditLog.timestamp.desc())
        .limit(min(limit, 200))
        .offset(offset)
    )
    return result.scalars().all()


@router.get("/{log_id}", response_model=AuditLogRead)
@limiter.limit("20/minute")
async def get_audit_entry(
    request: Request,
    log_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    _admin: User = Depends(require_admin),
):
    result = await db.execute(select(AuditLog).where(AuditLog.log_id == log_id))
    entry = result.scalar_one_or_none()
    if not entry:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Audit entry not found.")
    return entry
