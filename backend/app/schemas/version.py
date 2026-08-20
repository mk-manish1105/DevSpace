import uuid
from datetime import datetime

from pydantic import BaseModel, ConfigDict


class VersionCreate(BaseModel):
    file_id: uuid.UUID
    content: str


class VersionResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    file_id: uuid.UUID
    version_number: int
    content: str
    created_at: datetime