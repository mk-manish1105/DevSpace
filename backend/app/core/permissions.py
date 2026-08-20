from uuid import UUID

from fastapi import Depends
from sqlalchemy.orm import Session

from app.core.exceptions import ForbiddenException
from app.database import get_db
from app.dependencies import get_current_user
from app.models.project_member import ProjectRole
from app.models.user import User
from app.repositories.member_repository import MemberRepository

ROLE_HIERARCHY = {
    ProjectRole.VIEWER: 1,
    ProjectRole.EDITOR: 2,
    ProjectRole.OWNER: 3,
}


def get_project_role(project_id: UUID, db: Session, current_user: User) -> ProjectRole:
    member_repo = MemberRepository(db)
    member = member_repo.get_by_project_and_user(project_id, current_user.id)
    if not member:
        raise ForbiddenException("You are not a member of this project")
    return member.role


def require_role(minimum_role: ProjectRole):
    """Dependency factory. project_id must be a path parameter on the route."""

    def dependency(
        project_id: UUID,
        db: Session = Depends(get_db),
        current_user: User = Depends(get_current_user),
    ) -> ProjectRole:
        role = get_project_role(project_id, db, current_user)
        if ROLE_HIERARCHY[role] < ROLE_HIERARCHY[minimum_role]:
            raise ForbiddenException(f"Requires {minimum_role.value} role or higher")
        return role

    return dependency