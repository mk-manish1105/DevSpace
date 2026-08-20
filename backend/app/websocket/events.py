import enum


class WSEventType(str, enum.Enum):
    USER_JOIN = "user_join"
    USER_LEAVE = "user_leave"
    TYPING = "typing"
    CURSOR_MOVE = "cursor_move"
    FILE_UPDATE = "file_update"
    PRESENCE_SYNC = "presence_sync"


def build_event(event_type: WSEventType, payload: dict) -> dict:
    return {"type": event_type.value, "payload": payload}