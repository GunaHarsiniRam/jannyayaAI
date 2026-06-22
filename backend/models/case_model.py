"""
JanNyaya AI — Case MongoDB Model
"""

from datetime import datetime
from typing import Optional, List, Dict, Any
from pydantic import BaseModel, Field
from bson import ObjectId


class TimelineEvent(BaseModel):
    date: Optional[str] = None
    event: str
    description: Optional[str] = None
    evidence: Optional[str] = None


class CaseModel(BaseModel):
    id: Optional[str] = Field(default=None, alias="_id")
    user_id: str
    title: str
    description: str
    category: str                             # property | labour | consumer | family | criminal | other
    sub_category: Optional[str] = None
    status: str = "open"                      # open | in_progress | resolved | closed
    priority: str = "medium"                  # low | medium | high | urgent
    location: Optional[str] = None
    timeline: List[TimelineEvent] = []
    ai_analysis: Optional[Dict[str, Any]] = None
    navigation_steps: Optional[List[Dict[str, Any]]] = None
    documents: List[str] = []                 # document IDs
    tags: List[str] = []
    notes: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    class Config:
        populate_by_name = True
        arbitrary_types_allowed = True
        json_encoders = {ObjectId: str}
