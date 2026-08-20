import time

import httpx

from app.code_executor.language_configs import get_language_config
from app.config import settings

JDOODLE_EXECUTE_URL = "https://api.jdoodle.com/v1/execute"
EXECUTION_TIMEOUT_SECONDS = 15
MAX_OUTPUT_CHARS = 10_000


class ExecutionResult:
    def __init__(self, stdout: str, stderr: str, exit_code: int | None, timed_out: bool, execution_time_ms: int):
        self.stdout = stdout
        self.stderr = stderr
        self.exit_code = exit_code
        self.timed_out = timed_out
        self.execution_time_ms = execution_time_ms


def run_code(language: str, code: str, stdin: str = "") -> ExecutionResult:
    config = get_language_config(language)
    if not config:
        return ExecutionResult("", f"Unsupported language: {language}", None, False, 0)

    start = time.monotonic()
    try:
        response = httpx.post(
            JDOODLE_EXECUTE_URL,
            json={
                "clientId": settings.JDOODLE_CLIENT_ID,
                "clientSecret": settings.JDOODLE_CLIENT_SECRET,
                "script": code,
                "stdin": stdin,
                "language": config.jdoodle_language,
                "versionIndex": config.jdoodle_version_index,
            },
            timeout=EXECUTION_TIMEOUT_SECONDS,
        )
        response.raise_for_status()
        data = response.json()
    except httpx.TimeoutException:
        return ExecutionResult("", "Execution timed out", None, True, int((time.monotonic() - start) * 1000))
    except httpx.HTTPError as exc:
        return ExecutionResult("", f"Execution service error: {exc}", None, False, int((time.monotonic() - start) * 1000))

    output = data.get("output", "")
    is_error = "error" in data and data.get("error")

    return ExecutionResult(
        stdout="" if is_error else output,
        stderr=output if is_error else "",
        exit_code=0 if not is_error else 1,
        timed_out=False,
        execution_time_ms=int((time.monotonic() - start) * 1000),
    )