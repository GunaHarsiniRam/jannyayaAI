"""
JanNyaya AI — AI Legal Department Router Endpoints
POST /api/v1/router/analyze
GET  /api/v1/router/history
"""

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from services.department_router_service import DepartmentRouterService
from utils.auth_utils import get_current_user

router = APIRouter()


class RouterRequest(BaseModel):
    problem: str = Field(..., min_length=10)


@router.post("/analyze", response_model=dict)
async def analyze_legal_problem(
    payload: RouterRequest,
    current_user: dict = Depends(get_current_user),
):
    """Classify legal issue and route to correct authority/department."""
    return await DepartmentRouterService.route_legal_problem(
        problem=payload.problem,
        user_id=current_user["user_id"]
    )


@router.get("/history", response_model=list)
async def get_router_history(current_user: dict = Depends(get_current_user)):
    return await DepartmentRouterService.get_history(current_user["user_id"])
