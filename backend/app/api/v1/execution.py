from uuid import UUID

from fastapi import APIRouter, Depends

from app.core.permissions import require_role
from app.models.project_member import ProjectRole
from app.schemas.execution import ExecutionRequest, ExecutionResponse
from app.services.execution_service import ExecutionService

router = APIRouter()


@router.post(
    "",
    response_model=ExecutionResponse,
    dependencies=[Depends(require_role(ProjectRole.VIEWER))],
)
def execute_code(project_id: UUID, file_id: UUID, data: ExecutionRequest):
    service = ExecutionService()
    return service.execute(data.language, data.code, data.stdin)