import re

USERNAME_PATTERN = re.compile(r"^[a-zA-Z0-9_]{3,50}$")
MAX_FILE_CONTENT_BYTES = 2_000_000  # 2MB per file, prevents abuse via giant payloads
MAX_CODE_EXECUTION_BYTES = 200_000  # 200KB for code sent to the execution sandbox


def is_valid_username(username: str) -> bool:
    return bool(USERNAME_PATTERN.match(username))


def is_within_size_limit(text: str, max_bytes: int) -> bool:
    return len(text.encode("utf-8")) <= max_bytes