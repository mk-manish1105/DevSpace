from uuid import UUID

from sqlalchemy.orm import Session

from app.core.exceptions import ForbiddenException, NotFoundException
from app.models.comment import Comment
from app.models.user import User
from app.repositories.comment_repository import CommentRepository
from app.repositories.file_repository import FileRepository
from app.schemas.comment import CommentCreate


class CommentService:
    def __init__(self, db: Session):
        self.db = db
        self.comment_repo = CommentRepository(db)
        self.file_repo = FileRepository(db)

    def create_comment(self, project_id: UUID, current_user: User, data: CommentCreate) -> Comment:
        file = self.file_repo.get_by_id(data.file_id)
        if not file or file.project_id != project_id:
            raise NotFoundException("File not found")

        if data.parent_id:
            parent = self.comment_repo.get_by_id(data.parent_id)
            if not parent or parent.file_id != data.file_id:
                raise NotFoundException("Parent comment not found")

        comment = Comment(
            file_id=data.file_id,
            user_id=current_user.id,
            parent_id=data.parent_id,
            line_number=data.line_number,
            content=data.content,
        )
        return self.comment_repo.create(comment)

    def list_comments(self, project_id: UUID, file_id: UUID) -> list[Comment]:
        file = self.file_repo.get_by_id(file_id)
        if not file or file.project_id != project_id:
            raise NotFoundException("File not found")
        return self.comment_repo.list_by_file(file_id)

    def delete_comment(self, project_id: UUID, comment_id: UUID, current_user: User) -> None:
        comment = self.comment_repo.get_by_id(comment_id)
        if not comment:
            raise NotFoundException("Comment not found")
        if comment.user_id != current_user.id:
            raise ForbiddenException("You can only delete your own comments")
        self.comment_repo.delete(comment)