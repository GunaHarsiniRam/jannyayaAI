"""
JanNyaya AI — Companion Features Pydantic Schemas
"""

from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from datetime import datetime


# ─── Legal Interview Schemas ──────────────────────────────────────────────────

class StartInterviewRequest(BaseModel):
    initial_situation: str = Field(..., min_length=10)
    case_id: Optional[str] = None


class RespondInterviewRequest(BaseModel):
    interview_id: str
    answer: str = Field(..., min_length=1)


class CaseUnderstandingReport(BaseModel):
    category: str
    known_facts: List[str] = []
    missing_info: List[str] = []
    required_documents: List[str] = []
    next_steps: List[str] = []


class InterviewResponse(BaseModel):
    interview_id: str
    status: str  # 'started' | 'completed'
    current_question_index: int
    total_questions: int
    next_question: Optional[str] = None
    case_understanding: Optional[CaseUnderstandingReport] = None


# ─── Document Translation Schemas ─────────────────────────────────────────────

class TranslateDocumentRequest(BaseModel):
    text: str = Field(..., min_length=5)
    target_language: str = Field(default="en")  # 'en' | 'hi' | 'ta'


class TranslateDocumentResponse(BaseModel):
    simplified_explanation: str
    risk_explanation: str
    important_points: List[str] = []


# ─── Emergency Helper Schemas ─────────────────────────────────────────────────

class EmergencyAnalysisRequest(BaseModel):
    situation: str = Field(..., min_length=5)


class EmergencyAnalysisResponse(BaseModel):
    immediate_steps: List[str] = []
    rights_protection: List[str] = []
    warning_points: List[str] = []
    emergency_contacts: List[str] = []
    created_at: datetime
