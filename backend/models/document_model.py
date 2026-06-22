"""
JanNyaya AI — Document MongoDB Model
"""

from datetime import datetime
from typing import Optional, List, Dict, Any
from pydantic import BaseModel, Field
from bson import ObjectId


class RiskItem(BaseModel):
    clause: str
    risk_level: str          # RED | YELLOW | GREEN
    reason: str
    suggestion: str


class DocumentModel(BaseModel):
    id: Optional[str] = Field(default=None, alias="_id")
    user_id: str
    case_id: Optional[str] = None
    file_name: str
    original_name: str
    file_type: str                            # pdf | docx | image | txt
    file_size: int                            # bytes
    storage_path: str
    extracted_text: Optional[str] = None
    summary: Optional[str] = None
    key_clauses: Optional[List[str]] = None
    risk_items: Optional[List[RiskItem]] = None
    overall_risk: Optional[str] = None        # LOW | MEDIUM | HIGH
    analysis_status: str = "pending"          # pending | processing | completed | failed
    document_type: Optional[str] = None       # rental_agreement | legal_notice | contract | fir | other
    language_detected: Optional[str] = None
    is_fake_notice: Optional[bool] = None
    fake_notice_confidence: Optional[float] = None
    fake_notice_reasons: Optional[List[str]] = None
    metadata: Optional[Dict[str, Any]] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    class Config:
        populate_by_name = True
        arbitrary_types_allowed = True
        json_encoders = {ObjectId: str}
