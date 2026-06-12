"""Devices router: register, telemetry ingest, list, deactivate."""
import uuid
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from config import settings
from core.dependencies import get_current_user, require_admin, require_analyst
from core.rate_limiter import limiter
from database import get_db
from models.device import Device
from models.event import Event
from models.user import User
from schemas.device import DeviceCreate, DeviceTelemetry, DeviceRead
from services.safecharge_logic import evaluate_telemetry

router = APIRouter()


@router.post("/register", response_model=DeviceRead, status_code=status.HTTP_201_CREATED)
@limiter.limit("10/minute")
async def register_device(
    request: Request,
    body: DeviceCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_analyst),
):
    # Analyst-level on purpose: the SafeCharge emulator authenticates with the
    # seeded analyst service account and must be able to register its devices.
    device = Device(
        registered_by_id=current_user.id,
        device_name=body.device_name,
        firmware_version=body.firmware_version,
    )
    db.add(device)
    await db.commit()
    await db.refresh(device)
    return device


@router.get("", response_model=list[DeviceRead])
@limiter.limit("30/minute")
async def list_devices(
    request: Request,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_analyst),
):
    q = select(Device).where(Device.is_active == True)
    if current_user.role != "admin":
        q = q.where(Device.registered_by_id == current_user.id)
    result = await db.execute(q.order_by(Device.created_at.desc()))
    return result.scalars().all()


@router.get("/{device_id}", response_model=DeviceRead)
@limiter.limit("30/minute")
async def get_device(
    request: Request,
    device_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_analyst),
):
    result = await db.execute(select(Device).where(Device.device_id == device_id))
    device = result.scalar_one_or_none()
    # BOLA: 404 for not-found and unauthorized
    if device is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Device not found.")
    if device.registered_by_id != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Device not found.")
    return device


@router.post("/{device_id}/telemetry", status_code=status.HTTP_200_OK)
@limiter.limit(f"{settings.RATE_INGEST}/minute")
async def receive_telemetry(
    request: Request,
    device_id: uuid.UUID,
    body: DeviceTelemetry,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    result = await db.execute(select(Device).where(Device.device_id == device_id))
    device = result.scalar_one_or_none()
    if device is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Device not found.")

    risk_status, severity, flags = evaluate_telemetry(body)

    # Update device record
    device.risk_status = risk_status
    device.last_seen = datetime.now(timezone.utc)
    if body.firmware_version:
        device.firmware_version = body.firmware_version

    # Emit event — label as SIMULATED DEVICE
    status_word = risk_status
    event = Event(
        module="safecharge",
        layer=3,
        status=status_word,
        severity=severity,
        title=f"[SIMULATED DEVICE] {device.device_name}: {risk_status.upper()}",
        source_ref=str(device_id),
        location_label=device.device_name,
        details={
            "device_id": str(device_id),
            "flags": flags,
            "firmware_version": body.firmware_version,
            "tamper_flag": body.tamper_flag,
            "transaction_rate": body.transaction_rate,
            "simulated": True,
        },
        created_by=current_user.id,
    )
    db.add(event)
    await db.commit()

    return {
        "device_id": str(device_id),
        "risk_status": risk_status,
        "severity": severity,
        "flags": flags,
    }


@router.delete("/{device_id}", status_code=status.HTTP_204_NO_CONTENT)
@limiter.limit("5/minute")
async def deactivate_device(
    request: Request,
    device_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    _admin: User = Depends(require_admin),
):
    result = await db.execute(select(Device).where(Device.device_id == device_id))
    device = result.scalar_one_or_none()
    if device is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Device not found.")
    device.is_active = False
    await db.commit()
