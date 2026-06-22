"""
JanNyaya AI — Case Management Endpoints
"""

from typing import Optional
from fastapi import APIRouter, Depends, Query, status
from schemas.case_schemas import (
    CreateCaseRequest, UpdateCaseRequest, AddTimelineEventRequest,
    CaseResponse, CaseListResponse,
)
from services.case_service import CaseService
from utils.auth_utils import get_current_user

router = APIRouter()


@router.post("/", response_model=dict, status_code=status.HTTP_201_CREATED)
async def create_case(
    payload: CreateCaseRequest,
    current_user: dict = Depends(get_current_user),
):
    """Create a new legal case."""
    return await CaseService.create_case(payload, current_user["user_id"])


@router.get("/", response_model=CaseListResponse)
async def list_cases(
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=10, ge=1, le=50),
    status_filter: Optional[str] = Query(default=None, alias="status"),
    category: Optional[str] = Query(default=None),
    current_user: dict = Depends(get_current_user),
):
    """List all cases for the authenticated user."""
    return await CaseService.list_cases(
        user_id=current_user["user_id"],
        page=page,
        page_size=page_size,
        status_filter=status_filter,
        category_filter=category,
    )


@router.get("/{case_id}", response_model=dict)
async def get_case(
    case_id: str,
    current_user: dict = Depends(get_current_user),
):
    """Get a specific case by ID."""
    return await CaseService.get_case(case_id, current_user["user_id"])


@router.put("/{case_id}", response_model=dict)
async def update_case(
    case_id: str,
    payload: UpdateCaseRequest,
    current_user: dict = Depends(get_current_user),
):
    """Update a case."""
    return await CaseService.update_case(case_id, payload, current_user["user_id"])


@router.delete("/{case_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_case(
    case_id: str,
    current_user: dict = Depends(get_current_user),
):
    """Delete a case."""
    await CaseService.delete_case(case_id, current_user["user_id"])


@router.post("/{case_id}/timeline", response_model=dict)
async def add_timeline_event(
    case_id: str,
    payload: AddTimelineEventRequest,
    current_user: dict = Depends(get_current_user),
):
    """Add a timeline event to a case."""
    return await CaseService.add_timeline_event(case_id, payload, current_user["user_id"])
