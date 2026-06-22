"""
JanNyaya AI — User Profile Endpoints
"""

from fastapi import APIRouter, Depends, status
from schemas.user_schemas import UserProfileResponse, UpdateProfileRequest, UserStatsResponse
from schemas.auth_schemas import PasswordChangeRequest
from services.user_service import UserService
from services.case_service import CaseService
from utils.auth_utils import get_current_user

router = APIRouter()


@router.get("/me", response_model=UserProfileResponse)
async def get_profile(current_user: dict = Depends(get_current_user)):
    """Get the authenticated user's profile."""
    return await UserService.get_profile(current_user["user_id"])


@router.put("/me", response_model=UserProfileResponse)
async def update_profile(
    payload: UpdateProfileRequest,
    current_user: dict = Depends(get_current_user),
):
    """Update user profile information."""
    return await UserService.update_profile(current_user["user_id"], payload)


@router.post("/me/change-password", status_code=status.HTTP_204_NO_CONTENT)
async def change_password(
    payload: PasswordChangeRequest,
    current_user: dict = Depends(get_current_user),
):
    """Change the authenticated user's password."""
    await UserService.change_password(
        current_user["user_id"],
        payload.current_password,
        payload.new_password,
    )


@router.get("/me/stats", response_model=UserStatsResponse)
async def get_user_stats(current_user: dict = Depends(get_current_user)):
    """Get usage statistics for the authenticated user."""
    return await CaseService.get_user_stats(current_user["user_id"])
