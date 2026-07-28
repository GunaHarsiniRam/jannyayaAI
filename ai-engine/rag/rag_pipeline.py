"""
JanNyaya AI — RAG Pipeline (FIXED)
- Changed llm.invoke → await llm.ainvoke (non-blocking)
- Returns structured legal response even without vector context
- Clear error messages when API key missing
"""

import os
import sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', '..', 'backend'))
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))

from typing import List, Dict, Any, Optional, Tuple
from langchain_core.documents import Document

from llm.llm_client import get_llm, build_messages
from llm.prompts import LEGAL_ASSISTANT_SYSTEM_PROMPT
from embeddings.vector_store import similarity_search

LANGUAGE_NAMES = {"en": "English", "hi": "Hindi", "ta": "Tamil"}


def retrieve_context(query: str, k: int = 5) -> Tuple[str, List[Dict]]:
    """Retrieve documents from vector store. Returns fallback text if empty."""
    docs: List[Document] = similarity_search(query, k=k)
    if not docs:
        return (
            "No specific legal knowledge retrieved. Provide general legal awareness "
            "based on Indian law, and always recommend consulting a qualified lawyer.",
            []
        )

    context_parts, sources, seen = [], [], set()
    for doc in docs:
        snippet  = doc.page_content.strip()
        category = doc.metadata.get("category", "General")
        src_file = doc.metadata.get("filename", doc.metadata.get("source", "Legal KB"))
        context_parts.append(f"[{category.upper()}]\n{snippet}")
        key = f"{category}:{src_file}"
        if key not in seen:
            seen.add(key)
            sources.append({
                "title":    src_file.replace(".txt","").replace(".md","").replace("_"," ").title(),
                "snippet":  snippet[:200] + ("…" if len(snippet) > 200 else ""),
                "category": category,
            })

    return "\n\n---\n\n".join(context_parts), sources


async def run_rag_query(
    query: str,
    language: str = "en",
    conversation_history: Optional[List[Dict[str, str]]] = None,
    case_id: Optional[str] = None,
    user_id: Optional[str] = None,
) -> Dict[str, Any]:
    """
    Full RAG pipeline: retrieve → augment → generate.
    FIXED: uses await llm.ainvoke() to avoid blocking the event loop.
    """
    context, sources = retrieve_context(query)
    lang_name = LANGUAGE_NAMES.get(language, "English")

    memory_context = ""
    if case_id and user_id:
        try:
            from services.case_memory_service import CaseMemoryService
            memory_context = await CaseMemoryService.get_case_context(case_id, user_id)
        except Exception:
            pass

    full_context = context
    if memory_context:
        full_context = f"{memory_context}\n\n---\n\n{context}"

    system_prompt = LEGAL_ASSISTANT_SYSTEM_PROMPT.format(
        context=full_context,
        language=lang_name,
    )

    try:
        llm      = get_llm()
        messages = build_messages(system_prompt, query, conversation_history)

        # FIXED: async invoke — doesn't block event loop
        response = await llm.ainvoke(messages)
        answer   = response.content

        # Asynchronously extract new memories from this interaction
        if case_id and user_id:
            try:
                from services.case_memory_service import CaseMemoryService
                await CaseMemoryService.extract_memories_from_interaction(
                    case_id=case_id,
                    user_id=user_id,
                    user_msg=query,
                    ai_reply=answer
                )
            except Exception:
                pass

    except ValueError as e:
        # Missing API key — return instructive message
        answer = (
            f"⚠️ AI service not configured: {str(e)}\n\n"
            "To enable the AI legal assistant:\n"
            "1. Get a free Groq API key at https://console.groq.com\n"
            "2. Open backend/.env\n"
            "3. Set GROQ_API_KEY=your_key_here\n"
            "4. Restart the backend server"
        )
        sources = []

    except Exception as e:
        answer = (
            f"I encountered an error generating a response: {str(e)[:150]}\n\n"
            "Please check your API key configuration in backend/.env and try again."
        )
        sources = []

    # Generate suggested_actions SEPARATELY — never from the answer text
    suggested_actions = await _generate_action_items(query, answer, language)

    return {
        "answer":            answer,
        "legal_category":    _classify_legal_category(query),
        "sources":           sources,
        "suggested_actions": suggested_actions,
        "required_documents":_extract_document_list(answer),
        "confidence":        min(1.0, len(sources) / 5 * 0.8 + 0.2),
        "language":          language,
    }


def _classify_legal_category(query: str) -> str:
    q = query.lower()
    cats = {
        "Property & Rental Law":   ["property","tenant","landlord","rent","house","land","flat","lease","evict"],
        "Labour & Employment Law": ["employer","employee","salary","job","work","fired","dismiss","wage","labour","payment"],
        "Consumer Rights":         ["product","consumer","service","refund","defect","company","business","shop","fraud"],
        "Criminal Law":            ["police","fir","arrest","crime","criminal","case","complaint","accused","bail","custody"],
        "Family Law":              ["divorce","marriage","custody","maintenance","family","spouse","wife","husband","child","alimony"],
        "Constitutional Rights":   ["rights","fundamental","constitution","discrimination","equality","freedom","liberty"],
    }
    for category, keywords in cats.items():
        if any(kw in q for kw in keywords):
            return category
    return "General Legal"


async def _generate_action_items(query: str, answer: str, language: str) -> List[str]:
    """
    Generate practical next steps INDEPENDENTLY from the answer.
    These must be short, action-oriented, and never repeat the answer content.
    """
    lang_name = LANGUAGE_NAMES.get(language, "English")
    prompt = (
        f"Based on this legal situation: {query[:300]}\n\n"
        "Generate exactly 5-6 short, practical, action-oriented next steps the person should take immediately.\n"
        "Rules:\n"
        "- Each step must be a concrete action (verb-first)\n"
        "- Maximum 12 words per step\n"
        "- No explanations, no legal theory\n"
        "- Must be different from the legal explanation already given\n"
        f"- Respond in {lang_name}\n"
        "Format: one action per line, starting with a number (1. 2. 3. etc.)"
    )
    try:
        llm = get_llm(temperature=0.3, max_tokens=300)
        from langchain_core.messages import HumanMessage
        resp = await llm.ainvoke([HumanMessage(content=prompt)])
        lines = resp.content.strip().split("\n")
        actions = []
        for line in lines:
            line = line.strip()
            if not line:
                continue
            cleaned = line.lstrip("0123456789.-•* ").strip()
            if len(cleaned) > 5:
                actions.append(cleaned)
        return actions[:6]
    except Exception:
        # Fallback: generic actions based on category
        category = _classify_legal_category(query)
        return _fallback_actions(category)


def _fallback_actions(category: str) -> List[str]:
    defaults = [
        "Collect and preserve all relevant documents",
        "Record all dates, events, and communications",
        "Avoid signing any new documents without legal review",
        "Do not destroy or alter any evidence",
        "Contact the appropriate authority or court",
        "Consult a qualified legal professional immediately",
    ]
    specific = {
        "Property & Rental Law":   ["Secure your rental agreement and receipts", "Document property condition with photos", "Send a written notice to the other party", "File a complaint with the Rent Control Authority", "Consult a property lawyer"],
        "Labour & Employment Law": ["Collect all salary slips and employment records", "Send a written demand notice to employer", "File a complaint with the Labour Commissioner", "Preserve all communication with employer", "Consult a labour law advocate"],
        "Criminal Law":            ["Do not speak to police without a lawyer present", "Contact a criminal lawyer immediately", "Preserve all evidence and witnesses", "Apply for anticipatory bail if needed", "File a counter-complaint if applicable"],
    }
    return specific.get(category, defaults)


def _extract_document_list(text: str) -> List[str]:
    keywords = [
        "rental agreement","lease agreement","fir","police complaint",
        "identity proof","aadhar","pan card","pay slip","salary slip",
        "employment contract","legal notice","court order","receipt",
        "bank statement","ownership documents","property documents",
    ]
    found    = []
    text_low = text.lower()
    for doc in keywords:
        if doc in text_low:
            found.append(doc.title())
    return found[:6]
