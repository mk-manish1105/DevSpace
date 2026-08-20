from uuid import UUID

from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.core.permissions import require_role
from app.database import get_db
from app.dependencies import get_current_user
from app.models.project_member import ProjectRole
from app.models.user import User
from app.schemas.comment import CommentCreate, CommentResponse
from app.services.comment_service import CommentService

router = APIRouter()


@router.post(
    "",
    response_model=CommentResponse,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(require_role(ProjectRole.VIEWER))],
)
def create_comment(
    project_id: UUID,
    data: CommentCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    service = CommentService(db)
    return service.create_comment(project_id, current_user, data)


@router.get(
    "",
    response_model=list[CommentResponse],
    dependencies=[Depends(require_role(ProjectRole.VIEWER))],
)
def list_comments(project_id: UUID, file_id: UUID, db: Session = Depends(get_db)):
    service = CommentService(db)
    return service.list_comments(project_id, file_id)


@router.delete(
    "/{comment_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    dependencies=[Depends(require_role(ProjectRole.VIEWER))],
)
def delete_comment(
    project_id: UUID,
    comment_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    service = CommentService(db)
    service.delete_comment(project_id, comment_id, current_user)
    return None