"""
JanNyaya AI — Authentication Endpoints
Handles user registration, login, token refresh, and logout.
"""

from fastapi import APIRouter, HTTPException, status, Depends
from schemas.auth_schemas import (
    UserRegisterRequest,
    UserLoginRequest,
    TokenResponse,
    RefreshTokenRequest,
)
from services.auth_service import AuthService

router = APIRouter()


@router.post("/register", response_model=TokenResponse, status_code=status.HTTP_201_CREATED)
async def register(payload: UserRegisterRequest):
    """Register a new user account."""
    return await AuthService.register(payload)


@router.post("/login", response_model=TokenResponse)
async def login(payload: UserLoginRequest):
    """Authenticate and receive JWT tokens."""
    return await AuthService.login(payload)


@router.post("/refresh", response_model=TokenResponse)
async def refresh_token(payload: RefreshTokenRequest):
    """Exchange a refresh token for a new access token."""
    return await AuthService.refresh(payload.refresh_token)


@router.post("/logout", status_code=status.HTTP_204_NO_CONTENT)
async def logout():
    """Invalidate the current session (client-side token removal)."""
    return None
