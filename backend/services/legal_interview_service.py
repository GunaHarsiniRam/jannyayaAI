"""
JanNyaya AI — AI Legal Interview Service
"""

import sys
import os
import json
import uuid
from datetime import datetime
from bson import ObjectId
from typing import Optional, Dict, Any, List

sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', '..', 'ai-engine'))
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))

from config.database import get_interviews_collection, get_cases_collection
from llm.llm_client import get_llm
from langchain_core.messages import HumanMessage, SystemMessage
from schemas.companion_schemas import CaseUnderstandingReport, InterviewResponse

QUESTION_GEN_PROMPT = """
You are an expert Indian legal assistant. The user has described their legal situation:
"{situation}"

To understand their situation better and draft a comprehensive case assessment, generate exactly 5 relevant, specific, and clear questions.
These questions should gather key details like dates, contract existence, notice details, verification status, or interactions with other parties.

Return the questions as a JSON list of 5 strings. Return ONLY the JSON list. Do not include any explanation, markdown formatting, or extra text.
Example:
[
  "Did you sign a formal rental agreement, and if so, what was the duration?",
  "When did you first discover the tenant was using the house for unauthorized activities?",
  "Do you have government-issued ID proofs of the tenant collected before renting?",
  "Have the police contacted you directly, or did they issue a written notice?",
  "Is the tenant still occupying the property currently?"
]
"""

REPORT_GEN_PROMPT = """
You are a senior Indian legal analyst. Based on the user's initial situation and their answers to 5 interview questions, compile a "Case Understanding Report".

Initial Situation: {situation}
Questions and Answers:
{qa_history}

Please analyze the above facts and produce a structured assessment in JSON format with these exact keys:
- category: A short string representing the legal category (e.g. Property Related Legal Situation, Criminal Law matter, Labour & Employment dispute, Consumer Complaint, Family Law case).
- known_facts: A list of facts clearly stated by the user.
- missing_info: A list of details that are still missing or unclear.
- required_documents: A list of documents, receipts, or agreements the user should gather.
- next_steps: Practical, immediate actions they should take (emphasizing that they should preserve evidence, keep records, and consult a qualified legal professional).

Return ONLY a valid JSON object matching this structure. Do not include markdown code block syntax (like ```json) or any conversational text.
Example:
{{
  "category": "Property dispute",
  "known_facts": ["Rental agreement signed", "Tenant has stopped paying rent"],
  "missing_info": ["Whether police have filed a formal complaint"],
  "required_documents": ["Rental agreement", "Bank statements showing rent defaults"],
  "next_steps": ["Preserve all chat histories", "Send a formal legal notice", "Consult a property lawyer"]
}}
"""


class LegalInterviewService:

    @staticmethod
    async def start_interview(initial_situation: str, user_id: str, case_id: Optional[str] = None) -> Dict[str, Any]:
        llm = get_llm(temperature=0.3)
        prompt = QUESTION_GEN_PROMPT.format(situation=initial_situation)
        
        try:
            response = await llm.ainvoke([HumanMessage(content=prompt)])
            text = response.content.strip()
            # Clean possible markdown wrap
            if text.startswith("```"):
                text = text.split("\n", 1)[1].rsplit("\n", 1)[0].strip()
                if text.startswith("json"):
                    text = text[4:].strip()
            questions = json.loads(text)
            if not isinstance(questions, list) or len(questions) == 0:
                raise ValueError("LLM did not return a valid list")
        except Exception as e:
            # Fallback questions
            questions = [
                "When did this situation begin or when was the relevant agreement signed?",
                "Do you have a written contract, notice, or formal documents related to this?",
                "What are the specific actions or demands made by the other party?",
                "Have any official authorities (like police or courts) been involved yet?",
                "What is the immediate outcome or resolution you are hoping to achieve?"
            ]

        # Standardise to exactly 5 questions
        questions = (questions + [
            "Are there any other critical details or communications you want to share?",
            "What documents do you currently have in your possession related to this?",
        ])[:5]

        doc = {
            "user_id": user_id,
            "case_id": case_id,
            "status": "started",
            "initial_situation": initial_situation,
            "current_question_index": 0,
            "questions": questions,
            "answers": [],
            "case_understanding": None,
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow(),
        }

        interviews = get_interviews_collection()
        result = await interviews.insert_one(doc)
        doc["interview_id"] = str(result.inserted_id)
        doc["status"] = "started"
        doc["next_question"] = questions[0]
        doc["total_questions"] = 5
        
        # Clean up database internal keys
        doc.pop("_id", None)
        return doc

    @staticmethod
    async def respond_interview(interview_id: str, answer: str, user_id: str) -> Dict[str, Any]:
        interviews = get_interviews_collection()
        interview = await interviews.find_one({"_id": ObjectId(interview_id), "user_id": user_id})
        
        if not interview:
            raise ValueError("Interview session not found.")
            
        answers = interview.get("answers", [])
        questions = interview.get("questions", [])
        current_idx = interview.get("current_question_index", 0)
        
        answers.append(answer)
        next_idx = current_idx + 1
        
        updates: Dict[str, Any] = {
            "answers": answers,
            "current_question_index": next_idx,
            "updated_at": datetime.utcnow(),
        }

        if next_idx < len(questions):
            # Interview ongoing
            updates["status"] = "started"
            await interviews.update_one({"_id": ObjectId(interview_id)}, {"$set": updates})
            
            return {
                "interview_id": interview_id,
                "status": "started",
                "current_question_index": next_idx,
                "total_questions": len(questions),
                "next_question": questions[next_idx],
                "case_understanding": None
            }
        else:
            # Interview complete: Generate Case Understanding Report
            updates["status"] = "completed"
            
            # Format QA history
            qa_list = []
            for q, a in zip(questions, answers):
                qa_list.append(f"Q: {q}\nA: {a}")
            qa_history = "\n\n".join(qa_list)
            
            prompt = REPORT_GEN_PROMPT.format(
                situation=interview["initial_situation"],
                qa_history=qa_history
            )
            
            try:
                llm = get_llm(temperature=0.2)
                response = await llm.ainvoke([HumanMessage(content=prompt)])
                text = response.content.strip()
                if text.startswith("```"):
                    text = text.split("\n", 1)[1].rsplit("\n", 1)[0].strip()
                    if text.startswith("json"):
                        text = text[4:].strip()
                report_data = json.loads(text)
            except Exception as e:
                report_data = {
                    "category": "General Legal Case",
                    "known_facts": [interview["initial_situation"]] + answers,
                    "missing_info": ["Specific contract dates", "Official correspondence details"],
                    "required_documents": ["Relevant agreements", "ID proofs", "Communication logs"],
                    "next_steps": ["Preserve all relevant evidence", "Consult a legal professional immediately"]
                }
                
            report = CaseUnderstandingReport(
                category=report_data.get("category", "General Legal Case"),
                known_facts=report_data.get("known_facts", []),
                missing_info=report_data.get("missing_info", []),
                required_documents=report_data.get("required_documents", []),
                next_steps=report_data.get("next_steps", [])
            )
            
            updates["case_understanding"] = report.model_dump()
            await interviews.update_one({"_id": ObjectId(interview_id)}, {"$set": updates})
            
            # If linked to a case, write the AI analysis directly to the case
            case_id = interview.get("case_id")
            if case_id:
                try:
                    cases = get_cases_collection()
                    await cases.update_one(
                        {"_id": ObjectId(case_id), "user_id": user_id},
                        {"$set": {"ai_analysis": report.model_dump(), "updated_at": datetime.utcnow()}}
                    )
                except Exception:
                    pass

            return {
                "interview_id": interview_id,
                "status": "completed",
                "current_question_index": next_idx,
                "total_questions": len(questions),
                "next_question": None,
                "case_understanding": report.model_dump()
            }

    @staticmethod
    async def get_interview_report(interview_id: str, user_id: str) -> Dict[str, Any]:
        interviews = get_interviews_collection()
        interview = await interviews.find_one({"_id": ObjectId(interview_id), "user_id": user_id})
        if not interview:
            raise ValueError("Interview session not found.")
        if interview.get("status") != "completed":
            raise ValueError("Interview report is not generated yet.")
        return interview.get("case_understanding", {})
