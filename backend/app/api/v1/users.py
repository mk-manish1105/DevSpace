from fastapi import APIRouter, Depends

from app.core.exceptions import NotFoundException
from app.database import get_db
from app.dependencies import get_current_user
from app.models.user import User
from app.repositories.user_repository import UserRepository
from app.schemas.user import UserResponse
from sqlalchemy.orm import Session

router = APIRouter()


@router.get("/lookup", response_model=UserResponse)
def lookup_user_by_username(
    username: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    user_repo = UserRepository(db)
    user = user_repo.get_by_username(username)
    if not user:
        raise NotFoundException("No user found with that username")
    return user