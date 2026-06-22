"""
JanNyaya AI — User Pydantic Schemas
"""

from pydantic import BaseModel, EmailStr, Field
from typing import Optional
from datetime import datetime


class UserProfileResponse(BaseModel):
    id: str
    name: str
    email: str
    language_preference: str
    phone: Optional[str] = None
    is_active: bool
    role: str
    created_at: datetime
    last_login: Optional[datetime] = None


class UpdateProfileRequest(BaseModel):
    name: Optional[str] = Field(default=None, min_length=2, max_length=100)
    language_preference: Optional[str] = Field(default=None, pattern="^(en|hi|ta)$")
    phone: Optional[str] = Field(default=None, max_length=15)


class UserStatsResponse(BaseModel):
    total_cases: int
    open_cases: int
    documents_uploaded: int
    conversations: int
