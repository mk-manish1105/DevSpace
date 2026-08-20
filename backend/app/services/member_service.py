from uuid import UUID

from sqlalchemy.orm import Session

from app.core.exceptions import ConflictException, ForbiddenException, NotFoundException
from app.models.project_member import ProjectMember, ProjectRole
from app.repositories.member_repository import MemberRepository
from app.repositories.user_repository import UserRepository
from app.schemas.member import MemberInvite, MemberUpdateRole


class MemberService:
    def __init__(self, db: Session):
        self.db = db
        self.member_repo = MemberRepository(db)
        self.user_repo = UserRepository(db)

    def invite_member(self, project_id: UUID, data: MemberInvite) -> ProjectMember:
        if not self.user_repo.get_by_id(data.user_id):
            raise NotFoundException("User not found")
        if self.member_repo.get_by_project_and_user(project_id, data.user_id):
            raise ConflictException("User is already a member of this project")

        member = ProjectMember(project_id=project_id, user_id=data.user_id, role=data.role)
        return self.member_repo.create(member)

    def list_members(self, project_id: UUID) -> list[ProjectMember]:
        return self.member_repo.list_by_project(project_id)

    def update_role(self, project_id: UUID, member_id: UUID, data: MemberUpdateRole) -> ProjectMember:
        member = self.member_repo.get_by_id(member_id)
        if not member or member.project_id != project_id:
            raise NotFoundException("Member not found")
        if member.role == ProjectRole.OWNER:
            raise ForbiddenException("Cannot change the owner's role")

        member.role = data.role
        self.db.commit()
        self.db.refresh(member)
        return member

    def remove_member(self, project_id: UUID, member_id: UUID) -> None:
        member = self.member_repo.get_by_id(member_id)
        if not member or member.project_id != project_id:
            raise NotFoundException("Member not found")
        if member.role == ProjectRole.OWNER:
            raise ForbiddenException("Cannot remove the project owner")

        self.member_repo.delete(member)