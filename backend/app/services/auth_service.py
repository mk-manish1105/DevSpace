from sqlalchemy.orm import Session

from app.core.exceptions import ConflictException, UnauthorizedException
from app.core.security import (
    create_access_token,
    create_refresh_token,
    decode_token,
    hash_password,
    verify_password,
)
from app.models.user import User
from app.redis_client.client import get_redis
from app.repositories.user_repository import UserRepository
from app.schemas.auth import TokenResponse
from app.schemas.user import UserCreate

REFRESH_BLACKLIST_PREFIX = "refresh_blacklist:"


class AuthService:
    def __init__(self, db: Session):
        self.db = db
        self.user_repo = UserRepository(db)

    def register(self, data: UserCreate) -> User:
        if self.user_repo.get_by_email(data.email):
            raise ConflictException("Email already registered")
        if self.user_repo.get_by_username(data.username):
            raise ConflictException("Username already taken")

        user = User(
            username=data.username,
            email=data.email,
            password_hash=hash_password(data.password),
        )
        return self.user_repo.create(user)

    def authenticate(self, email: str, password: str) -> User:
        user = self.user_repo.get_by_email(email)
        if not user or not verify_password(password, user.password_hash):
            raise UnauthorizedException("Invalid email or password")
        return user

    async def issue_tokens(self, user: User) -> TokenResponse:
        access_token = create_access_token(str(user.id))
        refresh_token, jti, expire = create_refresh_token(str(user.id))

        redis_client = get_redis()
        # store valid jti so refresh/logout can be checked against it (rotation-friendly)
        ttl_seconds = int((expire - expire.utcnow()).total_seconds()) if False else None
        await redis_client.set(f"active_refresh:{user.id}", jti)

        return TokenResponse(access_token=access_token, refresh_token=refresh_token)

    async def refresh_access_token(self, refresh_token: str) -> str:
        try:
            payload = decode_token(refresh_token)
        except ValueError as exc:
            raise UnauthorizedException("Invalid or expired refresh token") from exc

        if payload.get("type") != "refresh":
            raise UnauthorizedException("Invalid token type")

        user_id = payload.get("sub")
        jti = payload.get("jti")

        redis_client = get_redis()

        is_blacklisted = await redis_client.get(f"{REFRESH_BLACKLIST_PREFIX}{jti}")
        if is_blacklisted:
            raise UnauthorizedException("Refresh token has been revoked")

        active_jti = await redis_client.get(f"active_refresh:{user_id}")
        if active_jti != jti:
            raise UnauthorizedException("Refresh token is no longer active")

        return create_access_token(user_id)

    async def logout(self, refresh_token: str) -> None:
        try:
            payload = decode_token(refresh_token)
        except ValueError:
            return  # already invalid, nothing to revoke

        user_id = payload.get("sub")
        jti = payload.get("jti")
        exp = payload.get("exp")

        redis_client = get_redis()
        ttl = max(int(exp - __import__("time").time()), 1)
        await redis_client.set(f"{REFRESH_BLACKLIST_PREFIX}{jti}", "1", ex=ttl)
        await redis_client.delete(f"active_refresh:{user_id}")