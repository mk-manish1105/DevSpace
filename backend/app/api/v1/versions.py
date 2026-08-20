from uuid import UUID

from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.core.permissions import require_role
from app.database import get_db
from app.models.project_member import ProjectRole
from app.schemas.file import FileResponse
from app.schemas.version import VersionResponse
from app.services.version_service import VersionService

router = APIRouter()


@router.post(
    "",
    response_model=VersionResponse,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(require_role(ProjectRole.EDITOR))],
)
def create_version(project_id: UUID, file_id: UUID, db: Session = Depends(get_db)):
    service = VersionService(db)
    return service.create_version(project_id, file_id)


@router.get(
    "",
    response_model=list[VersionResponse],
    dependencies=[Depends(require_role(ProjectRole.VIEWER))],
)
def list_versions(project_id: UUID, file_id: UUID, db: Session = Depends(get_db)):
    service = VersionService(db)
    return service.list_versions(project_id, file_id)


@router.post(
    "/{version_id}/restore",
    response_model=FileResponse,
    dependencies=[Depends(require_role(ProjectRole.EDITOR))],
)
def restore_version(project_id: UUID, file_id: UUID, version_id: UUID, db: Session = Depends(get_db)):
    service = VersionService(db)
    return service.restore_version(project_id, file_id, version_id)