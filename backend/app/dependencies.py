from fastapi import Depends
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session

from app.core.exceptions import UnauthorizedException
from app.core.security import decode_token
from app.database import get_db
from app.models.user import User
from app.repositories.user_repository import UserRepository

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/v1/auth/login", auto_error=False)


def get_current_user(
    token: str | None = Depends(oauth2_scheme),
    db: Session = Depends(get_db),
) -> User:
    if not token:
        raise UnauthorizedException("Not authenticated")

    try:
        payload = decode_token(token)
    except ValueError as exc:
        raise UnauthorizedException("Invalid or expired token") from exc

    if payload.get("type") != "access":
        raise UnauthorizedException("Invalid token type")

    user_repo = UserRepository(db)
    user = user_repo.get_by_id(payload.get("sub"))
    if not user:
        raise UnauthorizedException("User not found")

    return user