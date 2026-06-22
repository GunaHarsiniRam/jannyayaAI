"""
JanNyaya AI — Mental Wellness Pydantic Schemas
"""

from pydantic import BaseModel, Field
from typing import Optional, List


class WellnessRequest(BaseModel):
    message: str = Field(..., min_length=5, max_length=1000)
    stress_level: Optional[int] = Field(default=None, ge=1, le=10)
    situation_type: Optional[str] = None    # arrest | notice | investigation | dispute
    language: str = Field(default="en", pattern="^(en|hi|ta)$")


class WellnessResponse(BaseModel):
    support_message: str
    breathing_exercise: Optional[str] = None
    action_checklist: List[str] = []
    affirmations: List[str] = []
    professional_resources: List[str] = []
    disclaimer: str = (
        "JanNyaya AI provides emotional support and information. "
        "It is not a mental health professional. "
        "If you are in crisis, please contact a mental health professional or helpline."
    )


class VoiceQueryRequest(BaseModel):
    language: str = Field(default="en", pattern="^(en|hi|ta)$")
    audio_format: str = "webm"
