from app.code_executor.executor import run_code
from app.schemas.execution import ExecutionResponse


class ExecutionService:
    def execute(self, language: str, code: str, stdin: str = "") -> ExecutionResponse:
        result = run_code(language, code, stdin)
        return ExecutionResponse(
            stdout=result.stdout,
            stderr=result.stderr,
            exit_code=result.exit_code,
            timed_out=result.timed_out,
            execution_time_ms=result.execution_time_ms,
        )