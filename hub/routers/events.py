"""Events router: ingest, list, summary, SSE stream, and model training trigger."""
import asyncio
import json
import uuid
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, Request, status
from fastapi.responses import StreamingResponse
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func

from config import settings
from core.dependencies import get_current_user, require_admin, require_analyst
from core.rate_limiter import limiter
from database import get_db
from models.event import Event
from models.user import User
from schemas.event import EventCreate, EventRead, EventSummary

router = APIRouter()

# Module → layer mapping
_MODULE_LAYER = {"secure_univio": 1, "api_anomaly": 2, "safecharge": 3}


@router.post("/ingest", response_model=EventRead, status_code=status.HTTP_201_CREATED)
@limiter.limit(f"{settings.RATE_INGEST}/minute")
async def ingest_event(
    request: Request,
    body: EventCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    layer = _MODULE_LAYER.get(body.module)
    if layer is None:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=f"Unknown module '{body.module}'. Valid values: {sorted(_MODULE_LAYER)}",
        )
    event = Event(
        module=body.module,
        layer=layer,
        status=body.status,
        severity=body.severity,
        title=body.title,
        source_ref=body.source_ref,
        location_label=body.location.label if body.location else None,
        location_lat=body.location.lat if body.location else None,
        location_lng=body.location.lng if body.location else None,
        details=body.details,
        created_by=current_user.id,
    )
    db.add(event)
    await db.commit()
    await db.refresh(event)
    return event


@router.get("", response_model=list[EventRead])
@limiter.limit("60/minute")
async def list_events(
    request: Request,
    module: str | None = None,
    severity: str | None = None,
    limit: int = 50,
    offset: int = 0,
    db: AsyncSession = Depends(get_db),
    _user: User = Depends(require_analyst),
):
    q = select(Event).order_by(Event.timestamp.desc())
    if module:
        q = q.where(Event.module == module)
    if severity:
        q = q.where(Event.severity == severity)
    q = q.limit(min(limit, 200)).offset(offset)
    result = await db.execute(q)
    return result.scalars().all()


@router.get("/summary", response_model=list[EventSummary])
@limiter.limit("30/minute")
async def events_summary(
    request: Request,
    db: AsyncSession = Depends(get_db),
    _user: User = Depends(require_analyst),
):
    result = await db.execute(
        select(Event.module, Event.severity, func.count().label("count"))
        .group_by(Event.module, Event.severity)
        .order_by(Event.module, Event.severity)
    )
    return [
        EventSummary(module=row.module, severity=row.severity, count=row.count)
        for row in result.all()
    ]


@router.get("/stream")
@limiter.limit("5/minute")
async def event_stream(
    request: Request,
    db: AsyncSession = Depends(get_db),
    _user: User = Depends(require_analyst),
):
    """Server-Sent Events: polls for new events every 3 seconds."""
    async def generator():
        last_seen: datetime = datetime.now(timezone.utc)
        while True:
            if await request.is_disconnected():
                break
            result = await db.execute(
                select(Event)
                .where(Event.timestamp > last_seen)
                .order_by(Event.timestamp.asc())
                .limit(20)
            )
            rows = result.scalars().all()
            for row in rows:
                last_seen = row.timestamp
                data = {
                    "event_id": str(row.event_id),
                    "module": row.module,
                    "severity": row.severity,
                    "status": row.status,
                    "title": row.title,
                    "timestamp": row.timestamp.isoformat(),
                }
                yield f"data: {json.dumps(data)}\n\n"
            await asyncio.sleep(3)

    return StreamingResponse(
        generator(),
        media_type="text/event-stream",
        headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"},
    )


@router.get("/{event_id}", response_model=EventRead)
@limiter.limit("60/minute")
async def get_event(
    request: Request,
    event_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    _user: User = Depends(require_analyst),
):
    result = await db.execute(select(Event).where(Event.event_id == event_id))
    event = result.scalar_one_or_none()
    if not event:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Event not found.")
    return event


@router.post("/train-model", status_code=status.HTTP_202_ACCEPTED)
@limiter.limit("1/hour")
async def trigger_model_training(
    request: Request,
    _admin: User = Depends(require_admin),
):
    """Trigger async retraining of the Isolation Forest on stored events."""
    from services.api_anomaly import train_model_background
    asyncio.create_task(train_model_background())
    return {"message": "Model training queued."}
