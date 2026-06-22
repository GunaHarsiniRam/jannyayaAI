"""
JanNyaya AI — Document Analyzer (FIXED)
- All LLM calls changed to await llm.ainvoke() (non-blocking)
- Better JSON parsing with fallbacks
- Fixed innocence support returning duplicates
"""

import os
import sys
import json
import re
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', '..', 'backend'))
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))

from typing import Dict, Any, List, Optional
from llm.llm_client import get_llm, build_messages
from llm.prompts import (
    RISK_SCANNER_SYSTEM_PROMPT,
    DOCUMENT_SUMMARY_SYSTEM_PROMPT,
    FAKE_NOTICE_SYSTEM_PROMPT,
    TIMELINE_SYSTEM_PROMPT,
    NAVIGATION_MAP_SYSTEM_PROMPT,
    INNOCENCE_SUPPORT_SYSTEM_PROMPT,
    WELLNESS_SYSTEM_PROMPT,
)


def _safe_json_parse(text: str, fallback: Dict) -> Dict:
    """Extract and parse the FIRST valid JSON object from LLM response."""
    # Try the full text first
    try:
        return json.loads(text.strip())
    except json.JSONDecodeError:
        pass

    # Find JSON block between first { and last }
    start = text.find('{')
    end   = text.rfind('}')
    if start != -1 and end != -1 and end > start:
        try:
            return json.loads(text[start:end+1])
        except json.JSONDecodeError:
            pass

    # Try code-block extraction (```json ... ```)
    match = re.search(r'```(?:json)?\s*(\{[\s\S]*?\})\s*```', text)
    if match:
        try:
            return json.loads(match.group(1))
        except json.JSONDecodeError:
            pass

    return fallback


async def analyze_document(
    document_text: str,
    document_type: Optional[str] = None,
    language: str = "en",
) -> Dict[str, Any]:
    """Full document analysis: summary + risk scan. FIXED: uses ainvoke."""
    llm       = get_llm(temperature=0.1)
    truncated = document_text[:4000]

    # Step 1: Summary
    summary_msgs     = build_messages(
        DOCUMENT_SUMMARY_SYSTEM_PROMPT,
        f"Document type: {document_type or 'Unknown'}\n\nContent:\n{truncated}"
    )
    summary_response = await llm.ainvoke(summary_msgs)   # FIXED: async
    summary          = summary_response.content

    # Step 2: Risk scan
    risk_msgs     = build_messages(
        RISK_SCANNER_SYSTEM_PROMPT,
        f"Analyze this {document_type or 'legal'} document for risks:\n\n{truncated}"
    )
    risk_response = await llm.ainvoke(risk_msgs)          # FIXED: async
    risk_data     = _safe_json_parse(risk_response.content, {
        "overall_risk": "MEDIUM", "risk_score": 0.5,
        "risks": [], "missing_clauses": [], "safe_clauses": [],
        "summary": "Risk analysis could not be parsed.",
        "recommendations": ["Consult a legal professional for review."]
    })

    return {
        "summary":          summary,
        "overall_risk":     risk_data.get("overall_risk", "MEDIUM"),
        "risk_score":       risk_data.get("risk_score", 0.5),
        "risk_items":       risk_data.get("risks", []),
        "missing_clauses":  risk_data.get("missing_clauses", []),
        "safe_clauses":     risk_data.get("safe_clauses", []),
        "recommendations":  risk_data.get("recommendations", []),
        "analysis_status":  "completed",
    }


async def scan_document_risks(
    document_text: str,
    document_type: Optional[str] = None,
) -> Dict[str, Any]:
    """Risk-only scan. FIXED: async."""
    llm       = get_llm(temperature=0.1)
    truncated = document_text[:4000]
    msgs      = build_messages(
        RISK_SCANNER_SYSTEM_PROMPT,
        f"Document type: {document_type or 'Unknown'}\n\n{truncated}"
    )
    response  = await llm.ainvoke(msgs)                   # FIXED
    return _safe_json_parse(response.content, {
        "overall_risk": "MEDIUM", "risk_score": 0.5,
        "risks": [], "missing_clauses": [], "safe_clauses": [],
        "summary": "Analysis unavailable.", "recommendations": [],
    })


async def generate_case_timeline(events_text: str, language: str = "en") -> Dict[str, Any]:
    """Generate structured timeline. FIXED: async."""
    llm  = get_llm(temperature=0.2)
    msgs = build_messages(
        TIMELINE_SYSTEM_PROMPT,
        f"Create a structured legal timeline from these events:\n\n{events_text}"
    )
    response = await llm.ainvoke(msgs)                    # FIXED
    return _safe_json_parse(response.content, {
        "events": [], "current_stage": "Unknown",
        "recommended_next_step": "Consult a legal professional",
        "summary": "Timeline could not be generated.",
    })


async def generate_navigation_map(situation: str, language: str = "en") -> Dict[str, Any]:
    """Generate legal navigation roadmap. FIXED: async."""
    llm  = get_llm(temperature=0.2)
    msgs = build_messages(
        NAVIGATION_MAP_SYSTEM_PROMPT,
        f"Situation: {situation}\n\nGenerate a step-by-step legal action roadmap."
    )
    response = await llm.ainvoke(msgs)                    # FIXED
    return _safe_json_parse(response.content, {
        "situation_summary": situation[:100],
        "legal_category": "General",
        "procedure_type": "General Legal Process",
        "steps": [],
        "important_warnings": ["Always consult a legal professional."],
        "professional_help_needed": True,
        "emergency_contacts": [],
    })


async def innocence_support_analysis(
    situation: str,
    relationship: str,
    language: str = "en",
) -> Dict[str, Any]:
    """Analysis for people involved without intent. FIXED: async, no duplicate fields."""
    llm  = get_llm(temperature=0.3)
    msgs = build_messages(
        INNOCENCE_SUPPORT_SYSTEM_PROMPT,
        f"Situation: {situation}\nUser's role/relationship: {relationship}"
    )
    response = await llm.ainvoke(msgs)                    # FIXED
    content  = response.content

    return {
        "situation_analysis":   content,
        "key_questions":        _extract_bullet_points(content),
        "documents_to_collect": _extract_section(content, ["document", "collect", "gather"]),
        "immediate_actions":    _extract_section(content, ["action", "step", "do now", "immediately"]),
        "do_not_do":            _extract_section(content, ["do not", "avoid", "don't", "never"]),
        "procedural_explanation": (
            "This is a general legal awareness response. "
            "Please consult a qualified lawyer for advice specific to your situation."
        ),
    }


async def mental_wellness_support(
    message: str,
    stress_level: Optional[int] = None,
    situation_type: Optional[str] = None,
    language: str = "en",
) -> Dict[str, Any]:
    """Empathetic support response. FIXED: async."""
    llm     = get_llm(temperature=0.5)
    context = f"User message: {message}"
    if stress_level:
        context += f"\nStress level: {stress_level}/10"
    if situation_type:
        context += f"\nSituation: {situation_type}"

    msgs     = build_messages(WELLNESS_SYSTEM_PROMPT, context)
    response = await llm.ainvoke(msgs)                    # FIXED
    content  = response.content

    return {
        "support_message": content,
        "breathing_exercise": (
            "Try the 4-7-8 breathing technique: "
            "Breathe in for 4 seconds → hold for 7 seconds → exhale for 8 seconds. "
            "Repeat 3 times."
        ),
        "action_checklist": [
            "Write down all important dates and events",
            "Gather documents related to your situation in one folder",
            "Contact a legal professional or legal aid service",
            "Inform a trusted family member or friend",
            "Focus only on what you can control right now",
        ],
        "affirmations": [
            "You have the right to understand your situation.",
            "Seeking legal help is a courageous and smart step.",
            "This situation is temporary — there is a way forward.",
            "You are not alone in this journey.",
        ],
        "professional_resources": [
            "NALSA Legal Aid Helpline: 15100",
            "iCall Mental Health: 9152987821",
            "Vandrevala Foundation (24/7): 1860-2662-345",
            "District Legal Services Authority (DLSA) — visit your district court",
        ],
    }


async def detect_fake_notice(document_text: str) -> Dict[str, Any]:
    """Fraud detection for legal notices. FIXED: async."""
    llm  = get_llm(temperature=0.1)
    msgs = build_messages(
        FAKE_NOTICE_SYSTEM_PROMPT,
        f"Analyze this document/notice for authenticity:\n\n{document_text[:3000]}"
    )
    response = await llm.ainvoke(msgs)                    # FIXED
    return _safe_json_parse(response.content, {
        "is_likely_fake": False, "confidence": 0.5,
        "red_flags": [], "missing_elements": [],
        "recommendation": "Unable to analyze. Consult a legal professional.",
    })


def _extract_bullet_points(text: str) -> List[str]:
    items = []
    for line in text.split("\n"):
        line = line.strip()
        if line.startswith(("- ", "• ", "* ", "✓", "→")) or \
           (len(line) > 2 and line[0].isdigit() and line[1] in '.):'): 
            cleaned = re.sub(r'^[-•*✓→\d.):]+\s*', '', line).strip()
            if len(cleaned) > 5:
                items.append(cleaned)
    return items[:8]


def _extract_section(text: str, keywords: List[str]) -> List[str]:
    """Extract lines that contain any of the given keywords."""
    items = []
    for line in text.split("\n"):
        line_l = line.lower().strip()
        if any(kw in line_l for kw in keywords):
            cleaned = re.sub(r'^[-•*✓→\d.):]+\s*', '', line).strip()
            if len(cleaned) > 5:
                items.append(cleaned)
    return items[:6] if items else _extract_bullet_points(text)[:4]
