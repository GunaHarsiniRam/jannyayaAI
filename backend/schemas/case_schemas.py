"""
JanNyaya AI — Case Management Pydantic Schemas
"""

from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from datetime import datetime


class TimelineEventSchema(BaseModel):
    date: Optional[str] = None
    event: str
    description: Optional[str] = None
    evidence: Optional[str] = None


class CreateCaseRequest(BaseModel):
    title: str = Field(..., min_length=5, max_length=200)
    description: str = Field(..., min_length=10)
    category: str                              # property | labour | consumer | family | criminal | other
    sub_category: Optional[str] = None
    location: Optional[str] = None
    tags: List[str] = []


class UpdateCaseRequest(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    status: Optional[str] = None
    priority: Optional[str] = None
    notes: Optional[str] = None
    tags: Optional[List[str]] = None


class AddTimelineEventRequest(BaseModel):
    date: Optional[str] = None
    event: str = Field(..., min_length=3)
    description: Optional[str] = None
    evidence: Optional[str] = None


class CaseResponse(BaseModel):
    id: str
    user_id: str
    title: str
    description: str
    category: str
    sub_category: Optional[str] = None
    status: str
    priority: str
    location: Optional[str] = None
    timeline: List[TimelineEventSchema] = []
    documents: List[str] = []
    tags: List[str] = []
    notes: Optional[str] = None
    ai_analysis: Optional[Dict[str, Any]] = None
    created_at: datetime
    updated_at: datetime


class CaseListResponse(BaseModel):
    cases: List[CaseResponse]
    total: int
    page: int
    page_size: int
