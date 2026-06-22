"""
JanNyaya AI — Document Pydantic Schemas
"""

from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from datetime import datetime


class DocumentUploadResponse(BaseModel):
    document_id: str
    file_name: str
    file_type: str
    file_size: int
    status: str = "uploaded"
    message: str = "Document uploaded successfully. Analysis will begin shortly."


class RiskClauseSchema(BaseModel):
    clause_text: str
    risk_level: str
    reason: str
    suggestion: str


class DocumentAnalysisResponse(BaseModel):
    document_id: str
    file_name: str
    document_type: Optional[str] = None
    summary: Optional[str] = None
    key_clauses: Optional[List[str]] = None
    risk_items: Optional[List[RiskClauseSchema]] = None
    overall_risk: Optional[str] = None
    missing_clauses: Optional[List[str]] = None
    recommendations: Optional[List[str]] = None
    analysis_status: str
    is_fake_notice: Optional[bool] = None
    fake_notice_confidence: Optional[float] = None
    fake_notice_reasons: Optional[List[str]] = None


class DocumentListResponse(BaseModel):
    documents: List[Dict[str, Any]]
    total: int


class FakeNoticeCheckResponse(BaseModel):
    is_likely_fake: bool
    confidence: float
    red_flags: List[str] = []
    missing_elements: List[str] = []
    recommendation: str
    disclaimer: str = "This is an AI analysis. Consult a legal professional to verify authenticity."
