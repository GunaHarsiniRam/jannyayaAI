"""
JanNyaya AI — Court Preparation Assistant Service
Analyzes case details and generates comprehensive court preparation report.
"""

import sys
import os
import json
from datetime import datetime
from typing import Dict, Any, List, Optional

sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', '..', 'ai-engine'))
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))

from config.database import get_database
from llm.llm_client import get_llm
from langchain_core.messages import HumanMessage

COURT_PREP_PROMPT = """
You are a senior Indian legal strategist and court preparation expert.
Analyze the following case details and generate a comprehensive court preparation report.

Case Details:
- Case Summary: {case_summary}
- Key Facts: {key_facts}
- Evidence Available: {evidence}
- Documents Available: {documents}
- Opposing Party: {opposing_party}
- Legal Issue: {legal_issue}

Generate a detailed court preparation report as JSON with these exact keys:

- case_summary: 3-4 sentence professional summary of the case
- chronological_facts: List of facts in chronological order (each as a string)
- strong_evidence: List of strong evidence points the user has
- weak_points: List of weaknesses or gaps in the case
- missing_evidence: List of evidence that would strengthen the case but is missing
- questions_lawyer_may_ask: List of 6-8 tough questions the opposing lawyer may ask
- questions_to_ask_lawyer: List of 5-7 important questions the user should ask their own lawyer
- suggested_additional_documents: List of additional documents to gather
- pre_court_checklist: List of 8-10 items to complete before court date
- preparation_score: Integer 0-100 representing overall preparation level
- score_breakdown: Object with keys: evidence (0-100), documents (0-100), facts (0-100), witnesses (0-100)
- score_explanation: 2-3 sentence explanation of the preparation score
- critical_warnings: List of 2-3 critical things to avoid doing
- recommended_legal_strategy: 2-3 sentence overview of recommended approach

Return ONLY valid JSON. Be specific and practical for Indian courts.
"""


class CourtPrepService:

    @staticmethod
    async def generate_preparation_report(
        case_summary: str,
        key_facts: str,
        evidence: str,
        documents: str,
        opposing_party: str,
        legal_issue: str,
        user_id: str,
        case_id: Optional[str] = None
    ) -> Dict[str, Any]:
        llm = get_llm(temperature=0.2)
        prompt = COURT_PREP_PROMPT.format(
            case_summary=case_summary,
            key_facts=key_facts,
            evidence=evidence or "Not specified",
            documents=documents or "Not specified",
            opposing_party=opposing_party or "Not specified",
            legal_issue=legal_issue
        )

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
                "case_summary": case_summary[:300],
                "chronological_facts": [key_facts] if key_facts else ["Facts not provided"],
                "strong_evidence": ["Evidence needs to be documented"],
                "weak_points": ["Insufficient information provided for full analysis"],
                "missing_evidence": ["Detailed evidence list required"],
                "questions_lawyer_may_ask": [
                    "Can you prove your claim with documentary evidence?",
                    "Were there any witnesses present?",
                    "Did you follow the proper legal procedure before filing?",
                    "What is the exact timeline of events?",
                ],
                "questions_to_ask_lawyer": [
                    "What is the strength of my case?",
                    "What is the expected timeline?",
                    "What are the possible outcomes?",
                    "What documents do I still need?",
                ],
                "suggested_additional_documents": ["All relevant agreements", "Communication records", "Identity proof"],
                "pre_court_checklist": [
                    "Organize all documents in chronological order",
                    "Make 3 copies of all documents",
                    "Prepare a written timeline of events",
                    "Consult your lawyer at least 3 days before",
                    "Dress formally for court",
                    "Arrive 30 minutes early",
                    "Keep your phone on silent",
                    "Do not speak unless asked by the judge",
                ],
                "preparation_score": 45,
                "score_breakdown": {"evidence": 40, "documents": 50, "facts": 45, "witnesses": 30},
                "score_explanation": "Your preparation score is moderate. More documentation and evidence organization is needed.",
                "critical_warnings": [
                    "Do not lie or exaggerate facts in court",
                    "Do not approach the opposing party without your lawyer",
                    "Do not sign any documents without legal advice",
                ],
                "recommended_legal_strategy": "Focus on gathering documentary evidence and organizing facts chronologically. Consult a qualified lawyer immediately."
            }

        # Store report
        try:
            db = get_database()
            doc = {
                "user_id": user_id,
                "case_id": case_id,
                "legal_issue": legal_issue,
                "preparation_score": result.get("preparation_score", 0),
                "report": result,
                "created_at": datetime.utcnow()
            }
            insert_result = await db["court_prep_reports"].insert_one(doc)
            result["report_id"] = str(insert_result.inserted_id)
        except Exception:
            pass

        return result

    @staticmethod
    async def get_history(user_id: str) -> List[Dict]:
        try:
            db = get_database()
            cursor = db["court_prep_reports"].find(
                {"user_id": user_id},
                {"_id": 1, "legal_issue": 1, "preparation_score": 1, "created_at": 1}
            ).sort("created_at", -1).limit(10)
            result = []
            async for doc in cursor:
                doc["id"] = str(doc.pop("_id"))
                result.append(doc)
            return result
        except Exception:
            return []
