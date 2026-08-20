from uuid import UUID

from sqlalchemy.orm import Session

from app.models.file import File
from app.repositories.base_repository import BaseRepository


class FileRepository(BaseRepository[File]):
    def __init__(self, db: Session):
        super().__init__(File, db)

    def list_by_project(self, project_id: UUID) -> list[File]:
        return self.db.query(File).filter(File.project_id == project_id).all()