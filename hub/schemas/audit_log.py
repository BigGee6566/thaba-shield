import uuid
from datetime import datetime

from pydantic import BaseModel


class AuditLogRead(BaseModel):
    log_id: uuid.UUID
    actor_id: uuid.UUID | None
    actor_email: str | None
    action: str
    target_type: str | None
    target_id: str | None
    ip_address: str | None
    status_code: int | None
    extra: dict
    timestamp: datetime

    model_config = {"from_attributes": True}
