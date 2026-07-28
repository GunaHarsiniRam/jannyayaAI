"""
JanNyaya AI — AI Government Scheme Advisor Service
Recommends government schemes based on user's legal situation and profile.
"""

import sys
import os
import json
from datetime import datetime
from typing import Dict, Any, List

sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', '..', 'ai-engine'))
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))

from config.database import get_database
from llm.llm_client import get_llm
from langchain_core.messages import HumanMessage

SCHEME_ADVISOR_PROMPT = """
You are an expert Indian government welfare scheme advisor. Based on the user's profile and legal situation,
recommend the most relevant government schemes they are eligible for.

User Profile:
- Situation: {situation}
- Category: {category}
- State: {state}
- Additional Details: {details}

Analyze and return a JSON object with:
- schemes: Array of scheme objects, each containing:
  - name: Full official scheme name
  - ministry: Responsible ministry/department
  - benefit_type: "Financial" | "Legal" | "Housing" | "Healthcare" | "Education" | "Employment" | "Insurance"
  - description: 2-3 sentence description of what the scheme provides
  - eligibility: List of 3-5 eligibility criteria
  - benefits: List of 3-5 specific benefits/amounts
  - documents_required: List of 4-6 required documents
  - application_steps: List of 4-6 steps to apply
  - official_website: Official government website URL
  - helpline: Helpline number if available
  - why_eligible: 1-2 sentence explanation of why this user qualifies
  - priority: "High" | "Medium" | "Low" based on relevance
- total_schemes: Number of schemes found
- summary: Brief 2-sentence summary of recommendations

Return ONLY valid JSON. Include 3-6 most relevant schemes.
Focus on real Indian government schemes: PM schemes, state schemes, legal aid, welfare boards.

Example scheme categories to consider based on situation:
- Workers/Labour: ESIC, EPF, Labour Welfare Fund, PM Shram Yogi Maandhan
- Women: PM Ujjwala, Beti Bachao, Widow Pension, Mahila Shakti Kendra
- Farmers: PM Kisan, Fasal Bima, Kisan Credit Card
- Senior Citizens: Senior Citizen Savings Scheme, Indira Gandhi Pension
- Legal Aid: NALSA schemes, District Legal Services Authority
- Housing: PMAY, Rajiv Awas Yojana
- Cyber Victims: Cyber Crime Compensation schemes
- Consumer: Consumer Welfare Fund

Return ONLY valid JSON. No markdown.
"""


class SchemeAdvisorService:

    @staticmethod
    async def get_scheme_recommendations(
        situation: str,
        category: str,
        state: str = "India",
        details: str = "",
        user_id: str = ""
    ) -> Dict[str, Any]:
        llm = get_llm(temperature=0.3)
        prompt = SCHEME_ADVISOR_PROMPT.format(
            situation=situation,
            category=category,
            state=state,
            details=details or "Not provided"
        )

        try:
            response = await llm.ainvoke([HumanMessage(content=prompt)])
            text = response.content.strip()
            if text.startswith("```"):
                text = text.split("\n", 1)[1].rsplit("\n", 1)[0].strip()
                if text.startswith("json"):
                    text = text[4:].strip()
            result = json.loads(text)
        except Exception:
            result = {
                "schemes": [
                    {
                        "name": "National Legal Services Authority (NALSA) Free Legal Aid",
                        "ministry": "Ministry of Law and Justice",
                        "benefit_type": "Legal",
                        "description": "Provides free legal services to eligible citizens including representation in courts, legal advice, and mediation.",
                        "eligibility": ["Annual income below Rs. 1 lakh", "Women and children", "SC/ST communities", "Victims of trafficking", "Persons with disabilities"],
                        "benefits": ["Free legal representation", "Free legal advice", "Free mediation services", "Legal awareness programs"],
                        "documents_required": ["Identity Proof", "Income Certificate", "Relevant case documents"],
                        "application_steps": ["Visit District Legal Services Authority", "Fill application form", "Submit documents", "Get assigned lawyer"],
                        "official_website": "https://nalsa.gov.in",
                        "helpline": "15100",
                        "why_eligible": "Based on your legal situation, you may qualify for free legal aid services.",
                        "priority": "High"
                    }
                ],
                "total_schemes": 1,
                "summary": "Based on your situation, free legal aid is available. Contact NALSA at 15100 for immediate assistance."
            }

        # Store recommendation
        try:
            db = get_database()
            await db["scheme_recommendations"].insert_one({
                "user_id": user_id,
                "situation": situation,
                "category": category,
                "state": state,
                "result": result,
                "created_at": datetime.utcnow()
            })
        except Exception:
            pass

        return result
