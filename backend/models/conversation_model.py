"""
JanNyaya AI — Conversation / Chat History MongoDB Model
"""

from datetime import datetime
from typing import Optional, List, Dict, Any
from pydantic import BaseModel, Field
from bson import ObjectId


class ChatMessage(BaseModel):
    role: str                                 # user | assistant | system
    content: str
    timestamp: datetime = Field(default_factory=datetime.utcnow)
    sources: Optional[List[Dict[str, Any]]] = None
    metadata: Optional[Dict[str, Any]] = None


class ConversationModel(BaseModel):
    id: Optional[str] = Field(default=None, alias="_id")
    user_id: str
    case_id: Optional[str] = None
    session_id: str
    title: Optional[str] = None
    language: str = "en"
    messages: List[ChatMessage] = []
    category: Optional[str] = None           # legal category detected
    is_active: bool = True
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    class Config:
        populate_by_name = True
        arbitrary_types_allowed = True
        json_encoders = {ObjectId: str}
