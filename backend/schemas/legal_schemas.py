"""
JanNyaya AI — Legal Assistant Pydantic Schemas
"""

from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any


# ─── Legal Query ──────────────────────────────────────────────────────────────

class LegalQueryRequest(BaseModel):
    query: str = Field(..., min_length=5, max_length=2000)
    language: str = Field(default="en", pattern="^(en|hi|ta)$")
    session_id: Optional[str] = None
    case_id: Optional[str] = None
    conversation_history: Optional[List[Dict[str, str]]] = []


class Source(BaseModel):
    title: str
    snippet: str
    category: Optional[str] = None


class LegalQueryResponse(BaseModel):
    answer: str
    legal_category: Optional[str] = None
    sources: List[Source] = []
    suggested_actions: List[str] = []
    required_documents: List[str] = []
    confidence: float = 0.0
    language: str = "en"
    session_id: Optional[str] = None
    disclaimer: str = (
        "This information is for legal awareness only. "
        "JanNyaya AI is not a lawyer and does not provide legal advice. "
        "Please consult a qualified legal professional for your specific situation."
    )


# ─── Risk Scanner ─────────────────────────────────────────────────────────────

class RiskScanRequest(BaseModel):
    document_text: str = Field(..., min_length=10)
    document_type: Optional[str] = None
    language: str = "en"


class RiskClause(BaseModel):
    clause_text: str
    risk_level: str           # RED | YELLOW | GREEN
    reason: str
    suggestion: str
    page_reference: Optional[str] = None


class RiskScanResponse(BaseModel):
    overall_risk: str         # LOW | MEDIUM | HIGH
    risk_score: float
    risks: List[RiskClause] = []
    missing_clauses: List[str] = []
    safe_clauses: List[str] = []
    summary: str
    recommendations: List[str] = []


# ─── Case Timeline ────────────────────────────────────────────────────────────

class TimelineRequest(BaseModel):
    events_text: str = Field(..., min_length=10)
    case_id: Optional[str] = None
    language: str = "en"


class TimelineEvent(BaseModel):
    date: Optional[str] = None
    event: str
    description: Optional[str] = None
    significance: Optional[str] = None       # LOW | MEDIUM | HIGH
    evidence_needed: Optional[List[str]] = None


class TimelineResponse(BaseModel):
    events: List[TimelineEvent] = []
    case_id: Optional[str] = None
    current_stage: Optional[str] = None
    recommended_next_step: Optional[str] = None
    summary: Optional[str] = None


# ─── Legal Navigation Map ─────────────────────────────────────────────────────

class NavigationMapRequest(BaseModel):
    situation: str = Field(..., min_length=10)
    procedure_type: Optional[str] = None
    language: str = "en"


class NavigationStep(BaseModel):
    step_number: int
    title: str
    description: str
    action_items: List[str] = []
    documents_needed: List[str] = []
    estimated_time: Optional[str] = None
    authority: Optional[str] = None          # which court/office/authority


class NavigationMapResponse(BaseModel):
    situation_summary: str
    legal_category: str
    procedure_type: str
    steps: List[NavigationStep] = []
    important_warnings: List[str] = []
    professional_help_needed: bool = True
    emergency_contacts: Optional[List[Dict[str, str]]] = None


# ─── Innocence Support ────────────────────────────────────────────────────────

class InnocenceSupportRequest(BaseModel):
    situation: str = Field(..., min_length=20)
    relationship_to_issue: str              # owner | employer | account_holder | other
    language: str = "en"


class InnocenceSupportResponse(BaseModel):
    situation_analysis: str
    key_questions: List[str] = []
    documents_to_collect: List[str] = []
    immediate_actions: List[str] = []
    do_not_do: List[str] = []
    procedural_explanation: str
    disclaimer: str = (
        "JanNyaya AI does not determine guilt or innocence. "
        "This guidance is for informational purposes only. "
        "Please consult a qualified legal professional immediately."
    )
