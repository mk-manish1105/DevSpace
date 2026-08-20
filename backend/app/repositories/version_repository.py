from uuid import UUID

from sqlalchemy import func
from sqlalchemy.orm import Session

from app.models.version import Version
from app.repositories.base_repository import BaseRepository


class VersionRepository(BaseRepository[Version]):
    def __init__(self, db: Session):
        super().__init__(Version, db)

    def list_by_file(self, file_id: UUID) -> list[Version]:
        return (
            self.db.query(Version)
            .filter(Version.file_id == file_id)
            .order_by(Version.version_number.desc())
            .all()
        )

    def get_next_version_number(self, file_id: UUID) -> int:
        latest = self.db.query(func.max(Version.version_number)).filter(Version.file_id == file_id).scalar()
        return (latest or 0) + 1