"""
JanNyaya AI — AI Legal Interview Endpoints
POST /api/v1/interview/start
POST /api/v1/interview/respond
GET  /api/v1/interview/report/{interview_id}
"""

from fastapi import APIRouter, Depends, HTTPException, status
from schemas.companion_schemas import (
    StartInterviewRequest,
    RespondInterviewRequest,
    InterviewResponse,
    CaseUnderstandingReport,
)
from services.legal_interview_service import LegalInterviewService
from utils.auth_utils import get_current_user

router = APIRouter()


@router.post("/start", response_model=dict, status_code=status.HTTP_201_CREATED)
async def start_interview(
    payload: StartInterviewRequest,
    current_user: dict = Depends(get_current_user),
):
    """Start an AI-powered legal interview. AI asks 5 targeted questions."""
    result = await LegalInterviewService.start_interview(
        initial_situation=payload.initial_situation,
        user_id=current_user["user_id"],
        case_id=payload.case_id,
    )
    return result


@router.post("/respond", response_model=dict)
async def respond_to_interview(
    payload: RespondInterviewRequest,
    current_user: dict = Depends(get_current_user),
):
    """Submit an answer to the current interview question. Returns next question or final report."""
    try:
        result = await LegalInterviewService.respond_interview(
            interview_id=payload.interview_id,
            answer=payload.answer,
            user_id=current_user["user_id"],
        )
        return result
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))


@router.get("/report/{interview_id}", response_model=dict)
async def get_interview_report(
    interview_id: str,
    current_user: dict = Depends(get_current_user),
):
    """Retrieve the completed Case Understanding Report for an interview."""
    try:
        report = await LegalInterviewService.get_interview_report(
            interview_id=interview_id,
            user_id=current_user["user_id"],
        )
        return report
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))


@router.get("/history", response_model=list)
async def list_interviews(
    current_user: dict = Depends(get_current_user),
):
    """List all interview sessions for the current user."""
    from config.database import get_interviews_collection
    interviews = get_interviews_collection()
    cursor = interviews.find(
        {"user_id": current_user["user_id"]},
        {"_id": 1, "status": 1, "initial_situation": 1, "created_at": 1, "case_id": 1}
    ).sort("created_at", -1).limit(20)

    result = []
    async for doc in cursor:
        doc["interview_id"] = str(doc.pop("_id"))
        result.append(doc)
    return result
