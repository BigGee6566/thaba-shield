import uuid
from datetime import datetime

from pydantic import BaseModel


class DocumentRead(BaseModel):
    doc_id: uuid.UUID
    owner_id: uuid.UUID
    filename: str
    mime_type: str
    file_size_bytes: int
    sha256_hash: str
    risk_score: float | None
    risk_label: str | None
    heuristic_flags: list
    event_id: uuid.UUID | None
    expires_at: datetime
    uploaded_at: datetime

    model_config = {"from_attributes": True}


class UploadResponse(BaseModel):
    doc_id: uuid.UUID
    risk_label: str
    risk_score: float | None
    heuristic_flags: list
    message: str
