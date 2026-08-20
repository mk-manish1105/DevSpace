from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text

from app.api.v1 import auth, comments, execution, files, members, projects, users, versions
from app.websocket import handlers as ws_handlers

from app.config import settings
from app.core.exceptions import AppException, app_exception_handler, unhandled_exception_handler
from app.core.logging_config import configure_logging
from app.database import engine
from app.redis_client.client import close_redis, get_redis


@asynccontextmanager
async def lifespan(app: FastAPI):
    configure_logging(settings.ENV)
    yield
    await close_redis()


app = FastAPI(
    title="DevSpace API",
    version="0.1.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.add_exception_handler(AppException, app_exception_handler)
app.add_exception_handler(Exception, unhandled_exception_handler)


@app.get("/health")
async def health_check():
    db_status = "ok"
    redis_status = "ok"

    try:
        with engine.connect() as conn:
            conn.execute(text("SELECT 1"))
    except Exception as exc:
        db_status = f"error: {exc}"

    try:
        redis_client = get_redis()
        await redis_client.ping()
    except Exception as exc:
        redis_status = f"error: {exc}"

    return {
        "status": "ok",
        "database": db_status,
        "redis": redis_status,
    }


app.include_router(auth.router, prefix="/api/v1/auth", tags=["auth"])
app.include_router(users.router, prefix="/api/v1/users", tags=["users"])
app.include_router(projects.router, prefix="/api/v1/projects", tags=["projects"])
app.include_router(files.router, prefix="/api/v1/projects/{project_id}/files", tags=["files"])
app.include_router(members.router, prefix="/api/v1/projects/{project_id}/members", tags=["members"])
app.include_router(
    execution.router,
    prefix="/api/v1/projects/{project_id}/files/{file_id}/execute",
    tags=["execution"],
)
app.include_router(
    versions.router,
    prefix="/api/v1/projects/{project_id}/files/{file_id}/versions",
    tags=["versions"],
)
app.include_router(comments.router, prefix="/api/v1/projects/{project_id}/comments", tags=["comments"])
app.include_router(ws_handlers.router, prefix="/api/v1")