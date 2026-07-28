"""
JanNyaya AI — AI Government Scheme Advisor Endpoints
POST /api/v1/schemes/recommend
"""

from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field
from typing import Optional
from services.scheme_advisor_service import SchemeAdvisorService
from utils.auth_utils import get_current_user

router = APIRouter()


class SchemeRequest(BaseModel):
    situation: str = Field(..., min_length=10)
    category: str = Field(default="General")
    state: str = Field(default="India")
    details: Optional[str] = None


@router.post("/recommend", response_model=dict)
async def recommend_schemes(
    payload: SchemeRequest,
    current_user: dict = Depends(get_current_user),
):
    """Recommend government schemes based on user's legal situation and profile."""
    return await SchemeAdvisorService.get_scheme_recommendations(
        situation=payload.situation,
        category=payload.category,
        state=payload.state,
        details=payload.details or "",
        user_id=current_user["user_id"]
    )
