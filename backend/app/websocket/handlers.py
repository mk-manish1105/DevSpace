import json

from fastapi import APIRouter, Query, WebSocket, WebSocketDisconnect, status

from app.core.security import decode_token
from app.database import SessionLocal
from app.repositories.member_repository import MemberRepository
from app.repositories.user_repository import UserRepository
from app.websocket.connection_manager import manager
from app.websocket.events import WSEventType, build_event

router = APIRouter()


async def _authenticate(project_id: str, token: str):
    try:
        payload = decode_token(token)
    except ValueError:
        return None
    if payload.get("type") != "access":
        return None

    user_id = payload.get("sub")
    db = SessionLocal()
    try:
        user = UserRepository(db).get_by_id(user_id)
        if not user:
            return None
        membership = MemberRepository(db).get_by_project_and_user(project_id, user.id)
        if not membership:
            return None
        return user
    finally:
        db.close()


@router.websocket("/ws/projects/{project_id}")
async def project_ws(websocket: WebSocket, project_id: str, token: str = Query(...)):
    user = await _authenticate(project_id, token)
    if not user:
        await websocket.close(code=status.WS_1008_POLICY_VIOLATION)
        return

    info = await manager.connect(project_id, websocket, str(user.id), user.username)

    await manager.broadcast(
        project_id,
        build_event(WSEventType.USER_JOIN, {
            "user_id": info.user_id,
            "username": info.username,
            "color": info.color,
        }),
        exclude_connection_id=info.connection_id,
    )

    await websocket.send_json(
        build_event(WSEventType.PRESENCE_SYNC, {"online_users": manager.get_online_users(project_id)})
    )

    try:
        while True:
            raw = await websocket.receive_text()
            try:
                message = json.loads(raw)
            except json.JSONDecodeError:
                continue

            event_type = message.get("type")
            payload = message.get("payload", {})

            if event_type == WSEventType.TYPING.value:
                await manager.broadcast(
                    project_id,
                    build_event(WSEventType.FILE_UPDATE, {
                        "file_id": payload.get("file_id"),
                        "content": payload.get("content"),
                        "user_id": info.user_id,
                        "username": info.username,
                    }),
                    exclude_connection_id=info.connection_id,
                )
            elif event_type == WSEventType.CURSOR_MOVE.value:
                await manager.broadcast(
                    project_id,
                    build_event(WSEventType.CURSOR_MOVE, {
                        "file_id": payload.get("file_id"),
                        "line": payload.get("line"),
                        "column": payload.get("column"),
                        "user_id": info.user_id,
                        "username": info.username,
                        "color": info.color,
                    }),
                    exclude_connection_id=info.connection_id,
                )
    except WebSocketDisconnect:
        pass
    finally:
        manager.disconnect(project_id, info.connection_id)
        await manager.broadcast(
            project_id,
            build_event(WSEventType.USER_LEAVE, {"user_id": info.user_id, "username": info.username}),
        )