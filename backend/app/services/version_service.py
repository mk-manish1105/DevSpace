from uuid import UUID

from sqlalchemy.orm import Session

from app.core.exceptions import NotFoundException
from app.models.file import File
from app.models.version import Version
from app.repositories.file_repository import FileRepository
from app.repositories.version_repository import VersionRepository


class VersionService:
    def __init__(self, db: Session):
        self.db = db
        self.version_repo = VersionRepository(db)
        self.file_repo = FileRepository(db)

    def _get_file_or_404(self, project_id: UUID, file_id: UUID) -> File:
        file = self.file_repo.get_by_id(file_id)
        if not file or file.project_id != project_id:
            raise NotFoundException("File not found")
        return file

    def create_version(self, project_id: UUID, file_id: UUID) -> Version:
        file = self._get_file_or_404(project_id, file_id)
        version_number = self.version_repo.get_next_version_number(file_id)
        version = Version(file_id=file_id, version_number=version_number, content=file.content)
        return self.version_repo.create(version)

    def list_versions(self, project_id: UUID, file_id: UUID) -> list[Version]:
        self._get_file_or_404(project_id, file_id)
        return self.version_repo.list_by_file(file_id)

    def restore_version(self, project_id: UUID, file_id: UUID, version_id: UUID) -> File:
        file = self._get_file_or_404(project_id, file_id)

        version = self.version_repo.get_by_id(version_id)
        if not version or version.file_id != file_id:
            raise NotFoundException("Version not found")

        file.content = version.content
        self.db.commit()
        self.db.refresh(file)
        return file