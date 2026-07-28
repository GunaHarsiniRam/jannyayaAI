"""
JanNyaya AI — AI Legal Application Generator Service
Generates professional legal documents based on user inputs.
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

DOCUMENT_TYPES = {
    "police_complaint": "Police Complaint / FIR Application",
    "consumer_complaint": "Consumer Court Complaint",
    "legal_notice": "Legal Notice",
    "rental_notice": "Rental / Eviction Notice",
    "rti_application": "RTI (Right to Information) Application",
    "employment_complaint": "Employment / Labour Complaint",
    "cyber_crime_complaint": "Cyber Crime Complaint",
    "property_complaint": "Property Dispute Complaint",
    "court_affidavit": "Court Affidavit Draft",
}

INTERVIEW_QUESTIONS = {
    "police_complaint": [
        "What is the nature of the incident? (theft, assault, fraud, etc.)",
        "When did the incident occur? (date and time)",
        "Where did the incident occur? (full address)",
        "Who is the accused? (name, address if known)",
        "What evidence do you have? (witnesses, documents, photos)",
        "What is the estimated loss or damage?",
    ],
    "consumer_complaint": [
        "What product or service did you purchase?",
        "From which company/seller did you buy it?",
        "What is the purchase date and amount paid?",
        "What is the defect or service failure?",
        "Did you contact the company? What was their response?",
        "What compensation are you seeking?",
    ],
    "legal_notice": [
        "Who is the notice being sent to? (name and address)",
        "What is the legal issue or dispute?",
        "What amount or action are you demanding?",
        "What is the deadline you are giving them to respond?",
        "What legal action will you take if they don't comply?",
        "What evidence supports your claim?",
    ],
    "rental_notice": [
        "What is the tenant's full name and address?",
        "What is the reason for the notice? (non-payment, illegal activity, etc.)",
        "How many months of rent are due (if applicable)?",
        "What is the notice period you are giving?",
        "What is the rental agreement date?",
        "What action will you take if they don't vacate?",
    ],
    "rti_application": [
        "Which government department/office are you filing RTI with?",
        "What specific information are you requesting?",
        "For what time period do you need the information?",
        "Why do you need this information? (optional)",
        "What is your preferred format for receiving information?",
    ],
    "employment_complaint": [
        "What is your employer's name and company address?",
        "What is the nature of the complaint? (unpaid salary, wrongful termination, harassment)",
        "What is the amount of unpaid wages or compensation claimed?",
        "For what period is the complaint? (dates)",
        "Did you raise this with HR? What was the response?",
        "What documents do you have? (appointment letter, salary slips, etc.)",
    ],
    "cyber_crime_complaint": [
        "What type of cyber crime occurred? (fraud, hacking, harassment, etc.)",
        "When did it occur? (date and time)",
        "What platform was used? (WhatsApp, email, website, etc.)",
        "What is the financial loss if any?",
        "Do you have screenshots or evidence?",
        "What is the accused's contact details if known?",
    ],
    "property_complaint": [
        "What is the nature of the property dispute? (encroachment, ownership, etc.)",
        "What is the property address and details?",
        "Who is the other party? (name and address)",
        "What documents do you have for the property?",
        "When did the dispute begin?",
        "What resolution are you seeking?",
    ],
    "court_affidavit": [
        "What is the purpose of this affidavit?",
        "What are the key facts you are declaring?",
        "In which court is this affidavit being filed?",
        "What is the case number if applicable?",
        "Are there any supporting documents to attach?",
    ],
}

APPLICATION_GEN_PROMPT = """
You are a senior Indian legal document drafter. Generate a professional, legally formatted document.

Document Type: {doc_type_label}
User Details:
{user_details}

Generate a complete, professional legal document with:
1. Proper header with date and reference number
2. Correct recipient address
3. Subject line
4. Formal salutation
5. Well-structured body with all relevant facts
6. Legal references where appropriate (cite specific Acts/Sections)
7. Clear demand/request
8. Professional closing
9. Signature area

The document must be:
- Professionally formatted
- Legally sound for Indian jurisdiction
- Ready to submit/send
- Include all standard legal language
- Reference relevant Indian laws

Return a JSON object with:
- document_title: Title of the document
- document_text: The complete formatted document text (use \\n for line breaks)
- legal_references: List of laws/sections cited
- important_notes: List of 2-3 important notes for the user
- next_steps: List of 3-4 steps after sending this document

Return ONLY valid JSON. No markdown outside JSON.
"""


class ApplicationGeneratorService:

    @staticmethod
    def get_document_types() -> Dict[str, str]:
        return DOCUMENT_TYPES

    @staticmethod
    def get_interview_questions(doc_type: str) -> List[str]:
        return INTERVIEW_QUESTIONS.get(doc_type, [
            "Describe your situation in detail",
            "Who is the other party involved?",
            "What outcome are you seeking?",
            "What evidence do you have?",
        ])

    @staticmethod
    async def generate_document(
        doc_type: str,
        answers: Dict[str, str],
        user_name: str,
        user_address: str,
        user_id: str
    ) -> Dict[str, Any]:
        doc_type_label = DOCUMENT_TYPES.get(doc_type, doc_type.replace("_", " ").title())
        questions = INTERVIEW_QUESTIONS.get(doc_type, [])

        # Format Q&A into user details
        user_details_parts = [f"Applicant Name: {user_name}", f"Applicant Address: {user_address}"]
        for i, q in enumerate(questions):
            ans = answers.get(f"q{i}", answers.get(str(i), "Not provided"))
            user_details_parts.append(f"Q: {q}\nA: {ans}")
        user_details = "\n\n".join(user_details_parts)

        llm = get_llm(temperature=0.2)
        prompt = APPLICATION_GEN_PROMPT.format(
            doc_type_label=doc_type_label,
            user_details=user_details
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
                "document_title": doc_type_label,
                "document_text": f"Document generation failed: {str(e)[:100]}. Please try again.",
                "legal_references": [],
                "important_notes": ["Please consult a legal professional before submitting this document."],
                "next_steps": ["Consult a lawyer", "Review the document carefully", "Submit to appropriate authority"]
            }

        # Store generated document
        try:
            db = get_database()
            doc_record = {
                "user_id": user_id,
                "doc_type": doc_type,
                "doc_type_label": doc_type_label,
                "answers": answers,
                "generated_document": result,
                "created_at": datetime.utcnow()
            }
            insert_result = await db["generated_applications"].insert_one(doc_record)
            result["application_id"] = str(insert_result.inserted_id)
        except Exception:
            pass

        return result

    @staticmethod
    async def get_history(user_id: str) -> List[Dict]:
        try:
            db = get_database()
            cursor = db["generated_applications"].find(
                {"user_id": user_id},
                {"_id": 1, "doc_type_label": 1, "created_at": 1}
            ).sort("created_at", -1).limit(20)
            result = []
            async for doc in cursor:
                doc["id"] = str(doc.pop("_id"))
                result.append(doc)
            return result
        except Exception:
            return []
