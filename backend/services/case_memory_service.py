"""
JanNyaya AI — Case Memory Service
"""

import sys
import os
import json
from datetime import datetime
from bson import ObjectId
from typing import List, Dict, Any

sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', '..', 'ai-engine'))
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))

from config.database import get_case_memory_collection
from llm.llm_client import get_llm
from langchain_core.messages import HumanMessage

MEMORY_EXTRACTION_PROMPT = """
You are an advanced legal case organizer. Analyze this user message and AI reply to extract any permanent facts, key dates, document titles, or milestones.

User Message: {user_msg}
AI Response: {ai_reply}

Identify any details that should be added to the case memory. Return a JSON list of objects, each containing:
- content: Clear, concise summary of the fact (e.g. 'Rental agreement signed in January 2024')
- memory_type: 'fact' | 'date' | 'document' | 'interaction'
- importance_level: 'high' | 'medium' | 'low'

Return ONLY the JSON list. If no relevant facts are found, return [].
Example:
[
  {{"content": "Rental agreement signed in Jan 2024", "memory_type": "fact", "importance_level": "high"}},
  {{"content": "Police contacted landlord regarding tenant activity on June 2024", "memory_type": "date", "importance_level": "medium"}}
]
"""


class CaseMemoryService:

    @staticmethod
    async def add_memory(
        case_id: str,
        user_id: str,
        content: str,
        memory_type: str = "fact",
        importance_level: str = "medium"
    ) -> Dict[str, Any]:
        memories = get_case_memory_collection()
        doc = {
            "case_id": case_id,
            "user_id": user_id,
            "memory_type": memory_type,
            "content": content,
            "importance_level": importance_level,
            "created_at": datetime.utcnow(),
        }
        result = await memories.insert_one(doc)
        doc["id"] = str(result.inserted_id)
        doc.pop("_id", None)
        return doc

    @staticmethod
    async def get_case_context(case_id: str, user_id: str) -> str:
        """Retrieves and formats memories as context for LLM prompt."""
        memories = get_case_memory_collection()
        cursor = memories.find({"case_id": case_id, "user_id": user_id}).sort("created_at", 1)
        
        parts = []
        async for m in cursor:
            mtype = m.get("memory_type", "fact").upper()
            content = m.get("content", "")
            imp = m.get("importance_level", "medium").upper()
            parts.append(f"- [{mtype}] {content} (Importance: {imp})")
            
        if not parts:
            return ""
            
        return "CASE MEMORY CONTEXT (Key facts remembered from previous interactions):\n" + "\n".join(parts)

    @staticmethod
    async def extract_memories_from_interaction(case_id: str, user_id: str, user_msg: str, ai_reply: str) -> List[Dict[str, Any]]:
        """Asynchronously extract and save key facts from conversation."""
        llm = get_llm(temperature=0.1)
        prompt = MEMORY_EXTRACTION_PROMPT.format(user_msg=user_msg, ai_reply=ai_reply)
        
        saved_memories = []
        try:
            response = await llm.ainvoke([HumanMessage(content=prompt)])
            text = response.content.strip()
            if text.startswith("```"):
                text = text.split("\n", 1)[1].rsplit("\n", 1)[0].strip()
                if text.startswith("json"):
                    text = text[4:].strip()
            facts = json.loads(text)
            
            if isinstance(facts, list):
                for fact in facts:
                    content = fact.get("content", "").strip()
                    if content and len(content) > 5:
                        mem = await CaseMemoryService.add_memory(
                            case_id=case_id,
                            user_id=user_id,
                            content=content,
                            memory_type=fact.get("memory_type", "fact"),
                            importance_level=fact.get("importance_level", "medium")
                        )
                        saved_memories.append(mem)
        except Exception:
            pass  # Avoid failing the request if memory extraction fails
            
        return saved_memories
