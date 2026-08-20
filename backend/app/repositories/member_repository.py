from uuid import UUID

from sqlalchemy.orm import Session

from app.models.project_member import ProjectMember
from app.repositories.base_repository import BaseRepository


class MemberRepository(BaseRepository[ProjectMember]):
    def __init__(self, db: Session):
        super().__init__(ProjectMember, db)

    def get_by_project_and_user(self, project_id: UUID, user_id: UUID) -> ProjectMember | None:
        return (
            self.db.query(ProjectMember)
            .filter(ProjectMember.project_id == project_id, ProjectMember.user_id == user_id)
            .first()
        )

    def list_by_project(self, project_id: UUID) -> list[ProjectMember]:
        return self.db.query(ProjectMember).filter(ProjectMember.project_id == project_id).all()