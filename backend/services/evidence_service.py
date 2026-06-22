"""
JanNyaya AI — Evidence Analysis Service
"""

import sys
import os
import json
from datetime import datetime
from bson import ObjectId
from typing import Dict, Any, List

sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', '..', 'ai-engine'))
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))

from config.database import get_evidence_collection
from llm.llm_client import get_llm
from langchain_core.messages import HumanMessage
from document_processing.ocr_processor import smart_extract

EVIDENCE_ANALYSIS_PROMPT = """
You are a senior legal expert analyzing a document uploaded as evidence for a legal case.
Extracted Text:
"{text}"

Analyze this evidence and output a JSON object containing:
- category: The document classification (e.g. Agreement, Legal Notice, Receipt, Chat Screenshot, Audio Transcript, ID Proof, Unknown).
- summary: A concise 1-2 sentence summary of what this document represents.
- importance_score: A score from 0.0 (unimportant) to 1.0 (highly critical/evidential) rating its legal importance to a case.
- importance_reason: A brief explanation of why this document is important or how it helps/harms a party in court.

Return ONLY the valid JSON object. Do not include markdown code block syntax (like ```json) or any conversational text.
Example:
{{
  "category": "Agreement",
  "summary": "This is a rental agreement between landlord and tenant signed in January 2024.",
  "importance_score": 0.9,
  "importance_reason": "It proves the formal tenancy relationship, monthly rent, and terms of lease."
}}
"""


class EvidenceService:

    @staticmethod
    async def analyze_and_store_evidence(
        file_path: str,
        file_name: str,
        file_type: str,
        case_id: str,
        user_id: str,
    ) -> Dict[str, Any]:
        
        # 1. Text Extraction
        extracted_text = ""
        ftype = file_type.lower().strip(".")
        
        # Handle audio transcription via voice endpoint utility
        if ftype in ("wav", "mp3", "webm", "m4a", "ogg", "aac"):
            try:
                from api.endpoints.voice import _transcribe_audio
                extracted_text = _transcribe_audio(file_path)
            except Exception as e:
                extracted_text = f"[Audio transcription error: {str(e)[:60]}]"
        else:
            try:
                # smart_extract handles pdf, doc, docx, images
                extracted_text = smart_extract(file_path, ftype)
            except Exception as e:
                extracted_text = f"[Text extraction failed: {str(e)[:60]}]"

        # If empty text extracted, set default helper text
        if not extracted_text or not extracted_text.strip():
            extracted_text = "[No readable text found in document]"

        # 2. AI Document Analysis
        if extracted_text.startswith("[No") or extracted_text.startswith("[Text"):
            analysis = {
                "category": "Unknown",
                "summary": "The document uploaded does not contain readable text.",
                "importance_score": 0.1,
                "importance_reason": "Could not extract readable text to evaluate its importance."
            }
        else:
            llm = get_llm(temperature=0.2)
            prompt = EVIDENCE_ANALYSIS_PROMPT.format(text=extracted_text[:4000]) # Limit tokens
            try:
                response = await llm.ainvoke([HumanMessage(content=prompt)])
                text = response.content.strip()
                if text.startswith("```"):
                    text = text.split("\n", 1)[1].rsplit("\n", 1)[0].strip()
                    if text.startswith("json"):
                        text = text[4:].strip()
                analysis = json.loads(text)
            except Exception as e:
                analysis = {
                    "category": "Other Evidence",
                    "summary": f"Evidence file: {file_name}",
                    "importance_score": 0.5,
                    "importance_reason": f"AI analysis failed: {str(e)[:60]}"
                }

        # 3. Store in MongoDB
        doc = {
            "user_id": user_id,
            "case_id": case_id,
            "file_name": file_name,
            "file_type": file_type,
            "category": analysis.get("category", "Other"),
            "ai_summary": analysis.get("summary", ""),
            "extracted_text": extracted_text,
            "importance_score": float(analysis.get("importance_score", 0.5)),
            "importance_reason": analysis.get("importance_reason", ""),
            "created_at": datetime.utcnow()
        }
        
        evidence = get_evidence_collection()
        result = await evidence.insert_one(doc)
        doc["id"] = str(result.inserted_id)
        doc.pop("_id", None)
        return doc

    @staticmethod
    async def list_evidence(case_id: str, user_id: str) -> List[Dict[str, Any]]:
        evidence = get_evidence_collection()
        cursor = evidence.find({"case_id": case_id, "user_id": user_id}).sort("created_at", -1)
        evidence_list = []
        async for doc in cursor:
            doc["id"] = str(doc.pop("_id"))
            evidence_list.append(doc)
        return evidence_list
