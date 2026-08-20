from uuid import UUID

from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.core.permissions import require_role
from app.database import get_db
from app.models.project_member import ProjectRole
from app.schemas.file import FileCreate, FileResponse, FileUpdate
from app.services.file_service import FileService

router = APIRouter()


@router.post(
    "",
    response_model=FileResponse,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(require_role(ProjectRole.EDITOR))],
)
def create_file(project_id: UUID, data: FileCreate, db: Session = Depends(get_db)):
    service = FileService(db)
    return service.create_file(project_id, data)


@router.get(
    "",
    response_model=list[FileResponse],
    dependencies=[Depends(require_role(ProjectRole.VIEWER))],
)
def list_files(project_id: UUID, db: Session = Depends(get_db)):
    service = FileService(db)
    return service.list_files(project_id)


@router.get(
    "/{file_id}",
    response_model=FileResponse,
    dependencies=[Depends(require_role(ProjectRole.VIEWER))],
)
def get_file(project_id: UUID, file_id: UUID, db: Session = Depends(get_db)):
    service = FileService(db)
    return service.get_file(project_id, file_id)


@router.put(
    "/{file_id}",
    response_model=FileResponse,
    dependencies=[Depends(require_role(ProjectRole.EDITOR))],
)
def update_file(project_id: UUID, file_id: UUID, data: FileUpdate, db: Session = Depends(get_db)):
    service = FileService(db)
    return service.update_file(project_id, file_id, data)


@router.delete(
    "/{file_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    dependencies=[Depends(require_role(ProjectRole.EDITOR))],
)
def delete_file(project_id: UUID, file_id: UUID, db: Session = Depends(get_db)):
    service = FileService(db)
    service.delete_file(project_id, file_id)
    return None