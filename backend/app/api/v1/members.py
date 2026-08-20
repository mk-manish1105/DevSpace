from uuid import UUID

from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.core.permissions import require_role
from app.database import get_db
from app.models.project_member import ProjectRole
from app.schemas.member import MemberInvite, MemberResponse, MemberUpdateRole
from app.services.member_service import MemberService

router = APIRouter()


@router.post(
    "",
    response_model=MemberResponse,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(require_role(ProjectRole.OWNER))],
)
def invite_member(project_id: UUID, data: MemberInvite, db: Session = Depends(get_db)):
    service = MemberService(db)
    return service.invite_member(project_id, data)


@router.get(
    "",
    response_model=list[MemberResponse],
    dependencies=[Depends(require_role(ProjectRole.VIEWER))],
)
def list_members(project_id: UUID, db: Session = Depends(get_db)):
    service = MemberService(db)
    return service.list_members(project_id)


@router.put(
    "/{member_id}",
    response_model=MemberResponse,
    dependencies=[Depends(require_role(ProjectRole.OWNER))],
)
def update_member_role(project_id: UUID, member_id: UUID, data: MemberUpdateRole, db: Session = Depends(get_db)):
    service = MemberService(db)
    return service.update_role(project_id, member_id, data)


@router.delete(
    "/{member_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    dependencies=[Depends(require_role(ProjectRole.OWNER))],
)
def remove_member(project_id: UUID, member_id: UUID, db: Session = Depends(get_db)):
    service = MemberService(db)
    service.remove_member(project_id, member_id)
    return None