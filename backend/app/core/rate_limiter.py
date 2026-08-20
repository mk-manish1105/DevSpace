import time

from fastapi import Request

from app.core.exceptions import AppException
from app.redis_client.client import get_redis


class RateLimitExceeded(AppException):
    def __init__(self, message: str = "Too many requests, please slow down"):
        super().__init__(message, status_code=429)


def rate_limit(max_requests: int, window_seconds: int, bucket: str):
    """
    Dependency factory for simple fixed-window rate limiting, keyed by client IP + bucket name.
    Use on sensitive endpoints like login/register to slow down brute-force attempts.
    """

    async def dependency(request: Request):
        client_ip = request.client.host if request.client else "unknown"
        redis_client = get_redis()
        window = int(time.time() // window_seconds)
        key = f"ratelimit:{bucket}:{client_ip}:{window}"

        current = await redis_client.incr(key)
        if current == 1:
            await redis_client.expire(key, window_seconds)

        if current > max_requests:
            raise RateLimitExceeded()

    return dependency