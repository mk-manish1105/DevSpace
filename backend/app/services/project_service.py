from uuid import UUID

from sqlalchemy.orm import Session

from app.core.exceptions import NotFoundException
from app.models.project import Project
from app.models.project_member import ProjectMember, ProjectRole
from app.models.user import User
from app.repositories.member_repository import MemberRepository
from app.repositories.project_repository import ProjectRepository
from app.schemas.project import ProjectCreate, ProjectUpdate


class ProjectService:
    def __init__(self, db: Session):
        self.db = db
        self.project_repo = ProjectRepository(db)
        self.member_repo = MemberRepository(db)

    def create_project(self, owner: User, data: ProjectCreate) -> Project:
        project = Project(owner_id=owner.id, name=data.name, description=data.description)
        project = self.project_repo.create(project)

        owner_membership = ProjectMember(project_id=project.id, user_id=owner.id, role=ProjectRole.OWNER)
        self.member_repo.create(owner_membership)

        return project

    def list_projects_for_user(self, user: User) -> list[Project]:
        return self.project_repo.list_for_user(user.id)

    def get_project(self, project_id: UUID) -> Project:
        project = self.project_repo.get_by_id(project_id)
        if not project:
            raise NotFoundException("Project not found")
        return project

    def update_project(self, project_id: UUID, data: ProjectUpdate) -> Project:
        project = self.get_project(project_id)
        if data.name is not None:
            project.name = data.name
        if data.description is not None:
            project.description = data.description
        self.db.commit()
        self.db.refresh(project)
        return project

    def delete_project(self, project_id: UUID) -> None:
        project = self.get_project(project_id)
        self.project_repo.delete(project)