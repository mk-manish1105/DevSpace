import uuid
from dataclasses import dataclass

from fastapi import WebSocket

CURSOR_COLORS = [
    "#F87171", "#FBBF24", "#34D399", "#60A5FA",
    "#A78BFA", "#F472B6", "#2DD4BF", "#FB923C",
]


@dataclass
class ConnectionInfo:
    connection_id: str
    websocket: WebSocket
    user_id: str
    username: str
    color: str


class ConnectionManager:
    def __init__(self):
        self._project_connections: dict[str, dict[str, ConnectionInfo]] = {}

    def _color_for_user(self, project_id: str, user_id: str) -> str:
        existing = self._project_connections.get(project_id, {})
        used_colors = {c.color for c in existing.values() if c.user_id != user_id}
        for c in CURSOR_COLORS:
            if c not in used_colors:
                return c
        index = abs(hash(user_id)) % len(CURSOR_COLORS)
        return CURSOR_COLORS[index]

    async def connect(self, project_id: str, websocket: WebSocket, user_id: str, username: str) -> ConnectionInfo:
        await websocket.accept()
        connection_id = str(uuid.uuid4())
        color = self._color_for_user(project_id, user_id)
        info = ConnectionInfo(connection_id, websocket, user_id, username, color)
        self._project_connections.setdefault(project_id, {})[connection_id] = info
        return info

    def disconnect(self, project_id: str, connection_id: str) -> None:
        connections = self._project_connections.get(project_id)
        if not connections:
            return
        connections.pop(connection_id, None)
        if not connections:
            self._project_connections.pop(project_id, None)

    def get_connections(self, project_id: str) -> list[ConnectionInfo]:
        return list(self._project_connections.get(project_id, {}).values())

    def get_online_users(self, project_id: str) -> list[dict]:
        seen: dict[str, dict] = {}
        for info in self.get_connections(project_id):
            seen[info.user_id] = {"user_id": info.user_id, "username": info.username, "color": info.color}
        return list(seen.values())

    async def broadcast(self, project_id: str, message: dict, exclude_connection_id: str | None = None) -> None:
        for info in self.get_connections(project_id):
            if info.connection_id == exclude_connection_id:
                continue
            try:
                await info.websocket.send_json(message)
            except Exception:
                pass


manager = ConnectionManager()