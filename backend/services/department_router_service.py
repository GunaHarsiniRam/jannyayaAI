"""
JanNyaya AI — AI Legal Department Router Service
Classifies legal issues and routes to correct authority/department.
"""

import sys
import os
import json
from datetime import datetime
from typing import Dict, Any

sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', '..', 'ai-engine'))
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))

from config.database import get_database
from llm.llm_client import get_llm
from langchain_core.messages import HumanMessage

DEPARTMENT_ROUTER_PROMPT = """
You are an expert Indian legal routing assistant. A citizen has described their legal problem.
Your task is to identify the EXACT correct authority, department, and legal forum they should approach.

User's Problem: "{problem}"

Analyze this and return a JSON object with these exact keys:
- primary_authority: The main authority to approach (e.g. "Consumer Court", "Labour Commissioner", "Civil Court", "Police Station", "Rent Control Authority")
- department: The government department responsible (e.g. "Ministry of Labour", "Housing Department", "Consumer Affairs Department")
- legal_forum: The specific legal forum (e.g. "District Consumer Disputes Redressal Commission", "Labour Court", "Civil Court", "High Court")
- why_this_authority: 2-3 sentence explanation of why this authority is the correct one
- priority: "High" | "Medium" | "Low" based on urgency
- expected_timeline: Realistic timeline (e.g. "15-30 days", "3-6 months", "1-2 years")
- documents_required: List of 4-6 specific documents needed
- step_by_step_process: List of 5-7 clear action steps in order
- alternative_authorities: List of 1-2 alternative authorities if primary doesn't work
- free_legal_aid: Boolean - whether free legal aid is available for this case
- helpline: Relevant helpline number if available (e.g. "1800-11-4000 Consumer Helpline")
- legal_basis: The specific Act or law that governs this issue (e.g. "Consumer Protection Act 2019")

Return ONLY valid JSON. No markdown, no explanation outside JSON.
Example structure:
{{
  "primary_authority": "District Consumer Disputes Redressal Commission",
  "department": "Consumer Affairs Department",
  "legal_forum": "Consumer Court",
  "why_this_authority": "Your issue involves a service deficiency by a landlord which falls under Consumer Protection Act 2019...",
  "priority": "Medium",
  "expected_timeline": "30-90 days",
  "documents_required": ["Rental Agreement", "Payment Receipts", "Identity Proof", "Communication Evidence", "Bank Statements"],
  "step_by_step_process": ["Gather all documents", "Send legal notice to landlord", "File complaint at Consumer Court", "Attend hearing", "Receive order"],
  "alternative_authorities": ["Rent Control Authority", "Civil Court"],
  "free_legal_aid": true,
  "helpline": "1800-11-4000",
  "legal_basis": "Consumer Protection Act 2019, Section 2(42)"
}}
"""


class DepartmentRouterService:

    @staticmethod
    async def route_legal_problem(problem: str, user_id: str) -> Dict[str, Any]:
        llm = get_llm(temperature=0.2)
        prompt = DEPARTMENT_ROUTER_PROMPT.format(problem=problem)

        try:
            response = await llm.ainvoke([HumanMessage(content=prompt)])
            text = response.content.strip()
            if text.startswith("```"):
                text = text.split("\n", 1)[1].rsplit("\n", 1)[0].strip()
                if text.startswith("json"):
                    text = text[4:].strip()
            result = json.loads(text)
        except Exception as e:
            result = {
                "primary_authority": "District Legal Services Authority",
                "department": "Law & Justice Department",
                "legal_forum": "District Court",
                "why_this_authority": "Based on your description, the District Legal Services Authority can provide free legal aid and route your case to the appropriate forum.",
                "priority": "Medium",
                "expected_timeline": "1-3 months",
                "documents_required": ["Identity Proof", "Relevant Agreements", "Communication Records", "Evidence Documents"],
                "step_by_step_process": ["Gather all relevant documents", "Visit District Legal Services Authority", "Get free legal consultation", "File appropriate complaint", "Follow up regularly"],
                "alternative_authorities": ["High Court", "Consumer Court"],
                "free_legal_aid": True,
                "helpline": "15100",
                "legal_basis": "Legal Services Authorities Act 1987"
            }

        # Store in DB
        try:
            db = get_database()
            doc = {
                "user_id": user_id,
                "problem": problem,
                "routing_result": result,
                "created_at": datetime.utcnow()
            }
            await db["department_routes"].insert_one(doc)
        except Exception:
            pass

        return result

    @staticmethod
    async def get_history(user_id: str):
        try:
            db = get_database()
            cursor = db["department_routes"].find(
                {"user_id": user_id},
                {"_id": 1, "problem": 1, "created_at": 1, "routing_result.primary_authority": 1}
            ).sort("created_at", -1).limit(10)
            result = []
            async for doc in cursor:
                doc["id"] = str(doc.pop("_id"))
                result.append(doc)
            return result
        except Exception:
            return []
