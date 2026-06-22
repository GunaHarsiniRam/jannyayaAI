"""
JanNyaya AI — Legal Assistant Service
Bridges FastAPI endpoints to the AI engine.
"""

import sys
import os
import uuid

# Add ai-engine to path (lazy import — only used when AI features are called)
AI_ENGINE_PATH = os.path.join(os.path.dirname(__file__), '..', '..', 'ai-engine')
if AI_ENGINE_PATH not in sys.path:
    sys.path.insert(0, AI_ENGINE_PATH)

from typing import Optional, List, Dict, Any
from datetime import datetime
from config.database import get_conversations_collection, get_legal_queries_collection
from schemas.legal_schemas import (
    LegalQueryRequest, LegalQueryResponse,
    RiskScanRequest, RiskScanResponse,
    TimelineRequest, TimelineResponse,
    NavigationMapRequest, NavigationMapResponse,
    InnocenceSupportRequest, InnocenceSupportResponse,
    Source,
)


class LegalService:

    @staticmethod
    async def process_query(
        payload: LegalQueryRequest,
        user_id: str,
    ) -> LegalQueryResponse:
        """Run RAG pipeline and persist conversation."""
        try:
            from rag.rag_pipeline import run_rag_query
            result = await run_rag_query(
                query=payload.query,
                language=payload.language,
                conversation_history=payload.conversation_history or [],
                case_id=payload.case_id,
                user_id=user_id,
            )
        except Exception as e:
            result = {
                "answer": (
                    "I'm currently unable to process your query due to a configuration issue. "
                    "Please ensure the AI engine is properly configured with valid API keys. "
                    f"Technical detail: {str(e)[:150]}"
                ),
                "legal_category": "General Legal",
                "sources": [],
                "suggested_actions": ["Consult a qualified legal professional directly."],
                "required_documents": [],
                "confidence": 0.0,
                "language": payload.language,
            }

        # Persist to conversation history
        session_id = payload.session_id or str(uuid.uuid4())
        try:
            convos = get_conversations_collection()
            await convos.update_one(
                {"session_id": session_id, "user_id": user_id},
                {
                    "$setOnInsert": {
                        "user_id": user_id,
                        "session_id": session_id,
                        "case_id": payload.case_id,
                        "language": payload.language,
                        "created_at": datetime.utcnow(),
                    },
                    "$push": {
                        "messages": {
                            "$each": [
                                {"role": "user", "content": payload.query, "timestamp": datetime.utcnow()},
                                {"role": "assistant", "content": result["answer"], "timestamp": datetime.utcnow()},
                            ]
                        }
                    },
                    "$set": {"updated_at": datetime.utcnow()},
                },
                upsert=True,
            )
        except Exception:
            pass  # Don't fail the request if persistence fails

        sources = [
            Source(
                title=s.get("title", "Legal Knowledge Base"),
                snippet=s.get("snippet", ""),
                category=s.get("category"),
            )
            for s in result.get("sources", [])
        ]

        return LegalQueryResponse(
            answer=result["answer"],
            legal_category=result.get("legal_category"),
            sources=sources,
            suggested_actions=result.get("suggested_actions", []),
            required_documents=result.get("required_documents", []),
            confidence=result.get("confidence", 0.0),
            language=result.get("language", payload.language),
            session_id=session_id,
        )

    @staticmethod
    async def risk_scan(payload: RiskScanRequest) -> RiskScanResponse:
        try:
            from document_processing.analyzer import scan_document_risks
            result = await scan_document_risks(
                payload.document_text,
                payload.document_type,
            )
        except Exception as e:
            return RiskScanResponse(
                overall_risk="UNKNOWN",
                risk_score=0.0,
                risks=[],
                summary=f"Risk scan unavailable: {str(e)[:100]}",
                recommendations=["Please consult a legal professional for document review."],
            )

        from schemas.legal_schemas import RiskClause
        risks = [
            RiskClause(
                clause_text=r.get("clause_text", ""),
                risk_level=r.get("risk_level", "YELLOW"),
                reason=r.get("reason", ""),
                suggestion=r.get("suggestion", ""),
            )
            for r in result.get("risks", [])
        ]

        return RiskScanResponse(
            overall_risk=result.get("overall_risk", "MEDIUM"),
            risk_score=result.get("risk_score", 0.5),
            risks=risks,
            missing_clauses=result.get("missing_clauses", []),
            safe_clauses=result.get("safe_clauses", []),
            summary=result.get("summary", ""),
            recommendations=result.get("recommendations", []),
        )

    @staticmethod
    async def generate_timeline(payload: TimelineRequest, user_id: str) -> TimelineResponse:
        try:
            from document_processing.analyzer import generate_case_timeline
            result = await generate_case_timeline(payload.events_text, payload.language)
        except Exception as e:
            return TimelineResponse(
                events=[],
                case_id=payload.case_id,
                current_stage="Analysis unavailable",
                recommended_next_step="Consult a legal professional.",
            )

        from schemas.legal_schemas import TimelineEvent
        events = [
            TimelineEvent(
                date=e.get("date"),
                event=e.get("event", ""),
                description=e.get("description"),
                significance=e.get("significance"),
                evidence_needed=e.get("evidence_needed", []),
            )
            for e in result.get("events", [])
        ]

        return TimelineResponse(
            events=events,
            case_id=payload.case_id,
            current_stage=result.get("current_stage"),
            recommended_next_step=result.get("recommended_next_step"),
            summary=result.get("summary"),
        )

    @staticmethod
    async def navigation_map(payload: NavigationMapRequest) -> NavigationMapResponse:
        try:
            from document_processing.analyzer import generate_navigation_map
            result = await generate_navigation_map(payload.situation, payload.language)
        except Exception as e:
            return NavigationMapResponse(
                situation_summary=payload.situation[:100],
                legal_category="General",
                procedure_type="General Legal Process",
                steps=[],
                important_warnings=["Consult a legal professional."],
                professional_help_needed=True,
            )

        from schemas.legal_schemas import NavigationStep
        steps = [
            NavigationStep(
                step_number=s.get("step_number", i + 1),
                title=s.get("title", f"Step {i+1}"),
                description=s.get("description", ""),
                action_items=s.get("action_items", []),
                documents_needed=s.get("documents_needed", []),
                estimated_time=s.get("estimated_time"),
                authority=s.get("authority"),
            )
            for i, s in enumerate(result.get("steps", []))
        ]

        return NavigationMapResponse(
            situation_summary=result.get("situation_summary", ""),
            legal_category=result.get("legal_category", "General"),
            procedure_type=result.get("procedure_type", ""),
            steps=steps,
            important_warnings=result.get("important_warnings", []),
            professional_help_needed=result.get("professional_help_needed", True),
            emergency_contacts=result.get("emergency_contacts", []),
        )

    @staticmethod
    async def innocence_support(
        payload: InnocenceSupportRequest,
    ) -> InnocenceSupportResponse:
        try:
            from document_processing.analyzer import innocence_support_analysis
            result = await innocence_support_analysis(
                payload.situation,
                payload.relationship_to_issue,
                payload.language,
            )
        except Exception as e:
            return InnocenceSupportResponse(
                situation_analysis="Analysis unavailable. Please consult a legal professional.",
                key_questions=[],
                documents_to_collect=["All relevant agreements", "Communication records", "Identity proof"],
                immediate_actions=["Consult a lawyer immediately"],
                do_not_do=["Do not destroy any documents", "Do not ignore legal notices"],
                procedural_explanation="Please seek professional legal advice immediately.",
            )

        return InnocenceSupportResponse(
            situation_analysis=result.get("situation_analysis", ""),
            key_questions=result.get("key_questions", []),
            documents_to_collect=result.get("documents_to_collect", []),
            immediate_actions=result.get("immediate_actions", []),
            do_not_do=result.get("do_not_do", []),
            procedural_explanation=result.get("procedural_explanation", ""),
        )
