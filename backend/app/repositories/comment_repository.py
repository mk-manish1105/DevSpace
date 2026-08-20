from uuid import UUID

from sqlalchemy.orm import Session

from app.models.comment import Comment
from app.repositories.base_repository import BaseRepository


class CommentRepository(BaseRepository[Comment]):
    def __init__(self, db: Session):
        super().__init__(Comment, db)

    def list_by_file(self, file_id: UUID) -> list[Comment]:
        return (
            self.db.query(Comment)
            .filter(Comment.file_id == file_id)
            .order_by(Comment.created_at.asc())
            .all()
        )