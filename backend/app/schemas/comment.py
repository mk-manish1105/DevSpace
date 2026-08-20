import uuid
from datetime import datetime

from pydantic import BaseModel, ConfigDict


class CommentCreate(BaseModel):
    file_id: uuid.UUID
    line_number: int
    content: str
    parent_id: uuid.UUID | None = None


class CommentResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    file_id: uuid.UUID
    user_id: uuid.UUID
    parent_id: uuid.UUID | None
    line_number: int
    content: str
    created_at: datetime