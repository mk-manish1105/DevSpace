import uuid
from datetime import datetime

from pydantic import BaseModel, ConfigDict, field_validator

from app.utils.validators import MAX_FILE_CONTENT_BYTES, is_within_size_limit


class FileBase(BaseModel):
    file_name: str
    language: str = "plaintext"


class FileCreate(FileBase):
    content: str = ""

    @field_validator("content")
    @classmethod
    def validate_content_size(cls, value: str) -> str:
        if not is_within_size_limit(value, MAX_FILE_CONTENT_BYTES):
            raise ValueError("File content exceeds maximum allowed size (2MB)")
        return value


class FileUpdate(BaseModel):
    file_name: str | None = None
    language: str | None = None
    content: str | None = None

    @field_validator("content")
    @classmethod
    def validate_content_size(cls, value: str | None) -> str | None:
        if value is not None and not is_within_size_limit(value, MAX_FILE_CONTENT_BYTES):
            raise ValueError("File content exceeds maximum allowed size (2MB)")
        return value


class FileResponse(FileBase):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    project_id: uuid.UUID
    content: str
    created_at: datetime
    updated_at: datetime