import uuid
from datetime import datetime
from typing import Literal

from pydantic import BaseModel


class LocationSchema(BaseModel):
    label: str | None = None
    lat: float | None = None
    lng: float | None = None


class EventCreate(BaseModel):
    # NOTE: layer is intentionally NOT accepted as input — it is derived
    # server-side from `module` (see routers/events.py).
    module: Literal["secure_univio", "api_anomaly", "safecharge"]
    status: Literal[
        "verified", "suspicious", "rejected",
        "normal", "warning", "threat",
        "safe", "vulnerable", "unsafe",
    ]
    severity: Literal["info", "normal", "warning", "critical"]
    title: str
    source_ref: str | None = None
    location: LocationSchema | None = None
    details: dict = {}


class EventRead(BaseModel):
    event_id: uuid.UUID
    module: str
    layer: int
    status: str
    severity: str
    title: str
    source_ref: str | None
    location_label: str | None
    location_lat: float | None
    location_lng: float | None
    details: dict
    timestamp: datetime
    created_by: uuid.UUID | None

    model_config = {"from_attributes": True}


class EventSummary(BaseModel):
    module: str
    severity: str
    count: int
