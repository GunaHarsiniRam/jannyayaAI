"""
JanNyaya AI — Mental Wellness Support Endpoints
"""

from fastapi import APIRouter, Depends
from schemas.wellness_schemas import WellnessRequest, WellnessResponse
from services.wellness_service import WellnessService
from utils.auth_utils import get_current_user

router = APIRouter()


@router.post("/support", response_model=WellnessResponse)
async def get_wellness_support(
    payload: WellnessRequest,
    current_user: dict = Depends(get_current_user),
):
    """
    Receive empathetic emotional support during a legal situation.
    Provides coping strategies, action checklists, and professional resources.
    """
    return await WellnessService.get_support(payload)
