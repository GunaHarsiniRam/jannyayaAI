"""
JanNyaya AI — Companion Feature Endpoints
POST /api/v1/companion/translate   — Legal document simplifier & translator
POST /api/v1/companion/emergency   — Emergency legal guidance
GET  /api/v1/companion/emergency/history
POST /api/v1/companion/memory/add
GET  /api/v1/companion/memory/{case_id}
"""

from fastapi import APIRouter, Depends, HTTPException, status
from schemas.companion_schemas import (
    TranslateDocumentRequest,
    TranslateDocumentResponse,
    EmergencyAnalysisRequest,
    EmergencyAnalysisResponse,
)
from services.translator_service import TranslatorService
from services.emergency_service import EmergencyService
from services.case_memory_service import CaseMemoryService
from utils.auth_utils import get_current_user
from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime

router = APIRouter()


# ─── Document Translator ──────────────────────────────────────────────────────

@router.post("/translate", response_model=TranslateDocumentResponse)
async def translate_legal_document(
    payload: TranslateDocumentRequest,
    current_user: dict = Depends(get_current_user),
):
    """
    Simplify and translate complex legal language into plain language.
    Supports: English (en), Hindi (hi), Tamil (ta).
    """
    result = await TranslatorService.simplify_and_translate(
        text=payload.text,
        target_language=payload.target_language,
    )
    return TranslateDocumentResponse(**result)


# ─── Emergency Legal Help ─────────────────────────────────────────────────────

@router.post("/emergency", response_model=dict, status_code=status.HTTP_201_CREATED)
async def emergency_legal_help(
    payload: EmergencyAnalysisRequest,
    current_user: dict = Depends(get_current_user),
):
    """
    🚨 Emergency legal guidance — provides immediate steps, rights, and contacts.
    AI responds with calm, practical guidance for urgent legal situations.
    """
    result = await EmergencyService.analyze_emergency(
        situation=payload.situation,
        user_id=current_user["user_id"],
    )
    return result


@router.get("/emergency/history", response_model=list)
async def emergency_history(
    current_user: dict = Depends(get_current_user),
):
    """Get recent emergency requests for the current user."""
    from config.database import get_emergency_requests_collection
    emergencies = get_emergency_requests_collection()
    cursor = emergencies.find(
        {"user_id": current_user["user_id"]},
        {"_id": 1, "situation": 1, "created_at": 1}
    ).sort("created_at", -1).limit(10)

    result = []
    async for doc in cursor:
        doc["id"] = str(doc.pop("_id"))
        result.append(doc)
    return result


# ─── Case Memory ──────────────────────────────────────────────────────────────

class AddMemoryRequest(BaseModel):
    case_id: str
    content: str = Field(..., min_length=3)
    memory_type: str = Field(default="fact")  # fact | date | document | interaction
    importance_level: str = Field(default="medium")  # high | medium | low


@router.post("/memory/add", response_model=dict, status_code=status.HTTP_201_CREATED)
async def add_case_memory(
    payload: AddMemoryRequest,
    current_user: dict = Depends(get_current_user),
):
    """Manually add a memory/fact to a case's persistent memory store."""
    result = await CaseMemoryService.add_memory(
        case_id=payload.case_id,
        user_id=current_user["user_id"],
        content=payload.content,
        memory_type=payload.memory_type,
        importance_level=payload.importance_level,
    )
    return result


@router.get("/memory/{case_id}", response_model=list)
async def get_case_memories(
    case_id: str,
    current_user: dict = Depends(get_current_user),
):
    """Retrieve all stored memories for a case."""
    from config.database import get_case_memory_collection
    memories = get_case_memory_collection()
    cursor = memories.find(
        {"case_id": case_id, "user_id": current_user["user_id"]}
    ).sort("created_at", 1)

    result = []
    async for doc in cursor:
        doc["id"] = str(doc.pop("_id"))
        result.append(doc)
    return result
