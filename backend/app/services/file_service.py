from uuid import UUID

from sqlalchemy.orm import Session

from app.core.exceptions import NotFoundException
from app.models.file import File
from app.repositories.file_repository import FileRepository
from app.schemas.file import FileCreate, FileUpdate


class FileService:
    def __init__(self, db: Session):
        self.db = db
        self.file_repo = FileRepository(db)

    def create_file(self, project_id: UUID, data: FileCreate) -> File:
        file = File(
            project_id=project_id,
            file_name=data.file_name,
            language=data.language,
            content=data.content,
        )
        return self.file_repo.create(file)

    def list_files(self, project_id: UUID) -> list[File]:
        return self.file_repo.list_by_project(project_id)

    def get_file(self, project_id: UUID, file_id: UUID) -> File:
        file = self.file_repo.get_by_id(file_id)
        if not file or file.project_id != project_id:
            raise NotFoundException("File not found")
        return file

    def update_file(self, project_id: UUID, file_id: UUID, data: FileUpdate) -> File:
        file = self.get_file(project_id, file_id)
        if data.file_name is not None:
            file.file_name = data.file_name
        if data.language is not None:
            file.language = data.language
        if data.content is not None:
            file.content = data.content
        self.db.commit()
        self.db.refresh(file)
        return file

    def delete_file(self, project_id: UUID, file_id: UUID) -> None:
        file = self.get_file(project_id, file_id)
        self.file_repo.delete(file)