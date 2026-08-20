from pydantic import BaseModel, field_validator

from app.utils.validators import MAX_CODE_EXECUTION_BYTES, is_within_size_limit

SUPPORTED_LANGUAGES = {"python", "cpp", "javascript", "java"}
MAX_STDIN_BYTES = 50_000


class ExecutionRequest(BaseModel):
    language: str
    code: str
    stdin: str = ""

    @field_validator("language")
    @classmethod
    def validate_language(cls, value: str) -> str:
        if value not in SUPPORTED_LANGUAGES:
            raise ValueError(f"Unsupported language. Must be one of: {', '.join(SUPPORTED_LANGUAGES)}")
        return value

    @field_validator("code")
    @classmethod
    def validate_code_size(cls, value: str) -> str:
        if not is_within_size_limit(value, MAX_CODE_EXECUTION_BYTES):
            raise ValueError("Code exceeds maximum allowed size for execution (200KB)")
        return value

    @field_validator("stdin")
    @classmethod
    def validate_stdin_size(cls, value: str) -> str:
        if not is_within_size_limit(value, MAX_STDIN_BYTES):
            raise ValueError("Input exceeds maximum allowed size (50KB)")
        return value


class ExecutionResponse(BaseModel):
    stdout: str
    stderr: str
    exit_code: int | None
    timed_out: bool
    execution_time_ms: int