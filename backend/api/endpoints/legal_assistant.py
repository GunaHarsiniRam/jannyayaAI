"""
JanNyaya AI — Legal Assistant Endpoints
RAG chatbot, risk scanner, timeline generator, navigation map.
"""

from fastapi import APIRouter, Depends, status
from schemas.legal_schemas import (
    LegalQueryRequest, LegalQueryResponse,
    RiskScanRequest, RiskScanResponse,
    TimelineRequest, TimelineResponse,
    NavigationMapRequest, NavigationMapResponse,
)
from services.legal_service import LegalService
from utils.auth_utils import get_current_user

router = APIRouter()


@router.post("/query", response_model=LegalQueryResponse)
async def legal_query(
    payload: LegalQueryRequest,
    current_user: dict = Depends(get_current_user),
):
    """Ask any legal question — powered by RAG over the legal knowledge base."""
    return await LegalService.process_query(payload, current_user["user_id"])


@router.post("/risk-scan", response_model=RiskScanResponse)
async def risk_scan(
    payload: RiskScanRequest,
    current_user: dict = Depends(get_current_user),
):
    """Scan a legal document text for risks, red flags, and unfair clauses."""
    return await LegalService.risk_scan(payload)


@router.post("/timeline", response_model=TimelineResponse)
async def generate_timeline(
    payload: TimelineRequest,
    current_user: dict = Depends(get_current_user),
):
    """Auto-generate a structured case timeline from natural language events."""
    return await LegalService.generate_timeline(payload, current_user["user_id"])


@router.post("/navigation-map", response_model=NavigationMapResponse)
async def legal_navigation_map(
    payload: NavigationMapRequest,
    current_user: dict = Depends(get_current_user),
):
    """Generate step-by-step legal navigation guidance for a given situation."""
    return await LegalService.navigation_map(payload)
