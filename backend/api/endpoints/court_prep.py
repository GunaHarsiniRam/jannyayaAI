"""
JanNyaya AI — Court Preparation Assistant Endpoints
POST /api/v1/court-prep/analyze
GET  /api/v1/court-prep/history
"""

from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field
from typing import Optional
from services.court_prep_service import CourtPrepService
from utils.auth_utils import get_current_user

router = APIRouter()


class CourtPrepRequest(BaseModel):
    case_summary: str = Field(..., min_length=10)
    key_facts: str = Field(..., min_length=10)
    legal_issue: str = Field(..., min_length=5)
    evidence: Optional[str] = None
    documents: Optional[str] = None
    opposing_party: Optional[str] = None
    case_id: Optional[str] = None


@router.post("/analyze", response_model=dict)
async def analyze_court_preparation(
    payload: CourtPrepRequest,
    current_user: dict = Depends(get_current_user),
):
    """Generate comprehensive court preparation report with preparation score."""
    return await CourtPrepService.generate_preparation_report(
        case_summary=payload.case_summary,
        key_facts=payload.key_facts,
        evidence=payload.evidence or "",
        documents=payload.documents or "",
        opposing_party=payload.opposing_party or "",
        legal_issue=payload.legal_issue,
        user_id=current_user["user_id"],
        case_id=payload.case_id
    )


@router.get("/history", response_model=list)
async def get_prep_history(current_user: dict = Depends(get_current_user)):
    return await CourtPrepService.get_history(current_user["user_id"])
