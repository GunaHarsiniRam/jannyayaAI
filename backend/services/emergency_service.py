"""
JanNyaya AI — Legal Emergency Support Service
"""

import sys
import os
import json
from datetime import datetime
from bson import ObjectId
from typing import Dict, Any

sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', '..', 'ai-engine'))
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))

from config.database import get_emergency_requests_collection
from llm.llm_client import get_llm
from langchain_core.messages import HumanMessage

EMERGENCY_PROMPT = """
You are an emergency legal crisis assistant. The user is in an urgent legal situation:
"{situation}"

Provide immediate, calm, and practical steps to guide them. Output a JSON object containing:
- immediate_steps: List of 4-5 immediate physical/verbal actions they should take right now.
- rights_protection: List of 2-3 legal rights they have in this situation (based on Indian law).
- warning_points: List of 2-3 warnings of things they should NOT do.
- emergency_contacts: List of 2-3 standard Indian emergency hotlines (e.g. 112 - National Emergency, 15100 - National Legal Aid).

Return ONLY the JSON object. Do not include markdown code block syntax (like ```json) or any conversational text.
Example:
{{
  "immediate_steps": ["Stay calm and speak politely.", "Ask the police officers for their names and identification.", "Ask if they have a written warrant or order for custody."],
  "rights_protection": ["You have the right to know the grounds of arrest under Section 50 CrPC.", "You have the right to remain silent and consult a lawyer."],
  "warning_points": ["Do not sign any blank paper or confessions under duress.", "Do not resist physically or argue aggressively."],
  "emergency_contacts": ["112 - Police / National Emergency", "15100 - Free Legal Aid Authority"]
}}
"""


class EmergencyService:

    @staticmethod
    async def analyze_emergency(situation: str, user_id: str) -> Dict[str, Any]:
        llm = get_llm(temperature=0.1)
        prompt = EMERGENCY_PROMPT.format(situation=situation)
        
        try:
            response = await llm.ainvoke([HumanMessage(content=prompt)])
            text = response.content.strip()
            if text.startswith("```"):
                text = text.split("\n", 1)[1].rsplit("\n", 1)[0].strip()
                if text.startswith("json"):
                    text = text[4:].strip()
            guidance = json.loads(text)
        except Exception as e:
            guidance = {
                "immediate_steps": [
                    "Stay calm and avoid panic.",
                    "Ask for the legal basis of the interaction (warrant, notice).",
                    "Contact a trusted family member or lawyer immediately."
                ],
                "rights_protection": [
                    "Right to be informed of reasons of arrest (Section 50 CrPC).",
                    "Right to counsel of choice."
                ],
                "warning_points": [
                    "Do not sign any document without reading."
                ],
                "emergency_contacts": [
                    "112 - National Emergency Number",
                    "15100 - National Legal Services Authority"
                ]
            }

        doc = {
            "user_id": user_id,
            "situation": situation,
            "generated_guidance": guidance,
            "created_at": datetime.utcnow()
        }
        
        emergencies = get_emergency_requests_collection()
        result = await emergencies.insert_one(doc)
        doc["id"] = str(result.inserted_id)
        doc.pop("_id", None)
        return doc
