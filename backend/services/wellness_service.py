"""
JanNyaya AI — Mental Wellness Service
"""

import sys
import os

AI_ENGINE_PATH = os.path.join(os.path.dirname(__file__), '..', '..', 'ai-engine')
sys.path.insert(0, AI_ENGINE_PATH)

from schemas.wellness_schemas import WellnessRequest, WellnessResponse


class WellnessService:

    @staticmethod
    async def get_support(payload: WellnessRequest) -> WellnessResponse:
        try:
            from document_processing.analyzer import mental_wellness_support
            result = await mental_wellness_support(
                message=payload.message,
                stress_level=payload.stress_level,
                situation_type=payload.situation_type,
                language=payload.language,
            )
        except Exception as e:
            result = {
                "support_message": (
                    "I understand you're going through a difficult time. Legal situations can feel "
                    "overwhelming, but remember you are not alone. Take a deep breath. "
                    "Focus on one step at a time. Start by writing down what happened and "
                    "gather any documents you have. Reaching out for legal help is a strong and "
                    "smart decision."
                ),
                "breathing_exercise": (
                    "Try the 4-7-8 breathing technique: Breathe in for 4 seconds, "
                    "hold for 7 seconds, exhale slowly for 8 seconds. Repeat 3 times."
                ),
                "action_checklist": [
                    "Write down all important dates and events",
                    "Collect all relevant documents in one folder",
                    "Contact a legal professional or legal aid",
                    "Talk to a trusted family member or friend",
                    "Focus on what you can control right now",
                ],
                "affirmations": [
                    "You have the right to understand your situation.",
                    "Seeking help is a courageous step forward.",
                    "This situation is temporary — there is a path forward.",
                    "You are not alone in this journey.",
                ],
                "professional_resources": [
                    "National Legal Services Authority (NALSA): 15100",
                    "iCall Mental Health Helpline: 9152987821",
                    "Vandrevala Foundation: 1860-2662-345 (24/7)",
                    "District Legal Services Authority (DLSA) in your area",
                ],
            }

        return WellnessResponse(
            support_message=result.get("support_message", ""),
            breathing_exercise=result.get("breathing_exercise"),
            action_checklist=result.get("action_checklist", []),
            affirmations=result.get("affirmations", []),
            professional_resources=result.get("professional_resources", []),
        )
