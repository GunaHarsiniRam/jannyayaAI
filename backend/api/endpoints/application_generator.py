"""
JanNyaya AI — AI Legal Application Generator Endpoints
GET  /api/v1/applications/types
GET  /api/v1/applications/questions/{doc_type}
POST /api/v1/applications/generate
GET  /api/v1/applications/history
"""

from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field
from typing import Dict, Optional
from services.application_generator_service import ApplicationGeneratorService
from utils.auth_utils import get_current_user

router = APIRouter()


class GenerateApplicationRequest(BaseModel):
    doc_type: str
    answers: Dict[str, str]
    user_name: str = Field(..., min_length=2)
    user_address: str = Field(..., min_length=5)


@router.get("/types", response_model=dict)
async def get_document_types(current_user: dict = Depends(get_current_user)):
    """Get all available legal document types."""
    return ApplicationGeneratorService.get_document_types()


@router.get("/questions/{doc_type}", response_model=list)
async def get_interview_questions(
    doc_type: str,
    current_user: dict = Depends(get_current_user),
):
    """Get interview questions for a specific document type."""
    return ApplicationGeneratorService.get_interview_questions(doc_type)


@router.post("/generate", response_model=dict)
async def generate_application(
    payload: GenerateApplicationRequest,
    current_user: dict = Depends(get_current_user),
):
    """Generate a professional legal document based on user answers."""
    return await ApplicationGeneratorService.generate_document(
        doc_type=payload.doc_type,
        answers=payload.answers,
        user_name=payload.user_name,
        user_address=payload.user_address,
        user_id=current_user["user_id"]
    )


@router.get("/history", response_model=list)
async def get_application_history(current_user: dict = Depends(get_current_user)):
    return await ApplicationGeneratorService.get_history(current_user["user_id"])
