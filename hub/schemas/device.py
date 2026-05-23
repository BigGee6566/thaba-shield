import uuid
from datetime import datetime

from pydantic import BaseModel


class DeviceCreate(BaseModel):
    device_name: str
    firmware_version: str | None = None


class DeviceTelemetry(BaseModel):
    device_id: uuid.UUID
    firmware_version: str | None = None
    tamper_flag: bool = False
    transaction_rate: float = 0.0
    voltage: float | None = None
    data_line_active: bool = False


class DeviceRead(BaseModel):
    device_id: uuid.UUID
    registered_by_id: uuid.UUID | None
    device_name: str
    firmware_version: str | None
    risk_status: str
    is_active: bool
    last_seen: datetime | None
    created_at: datetime

    model_config = {"from_attributes": True}
