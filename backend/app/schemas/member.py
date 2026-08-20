import uuid

from pydantic import BaseModel, ConfigDict

from app.models.project_member import ProjectRole


class MemberInvite(BaseModel):
    user_id: uuid.UUID
    role: ProjectRole = ProjectRole.VIEWER


class MemberUpdateRole(BaseModel):
    role: ProjectRole


class MemberResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    project_id: uuid.UUID
    user_id: uuid.UUID
    role: ProjectRole