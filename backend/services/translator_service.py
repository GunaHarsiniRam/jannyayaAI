"""
JanNyaya AI — Legal Document Translator Service
"""

import sys
import os
import json
from typing import Dict, Any

sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', '..', 'ai-engine'))
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))

from llm.llm_client import get_llm
from langchain_core.messages import HumanMessage

TRANSLATOR_PROMPT = """
You are an expert legal translator. Your task is to take the following complex legal clause or text, simplify it, and translate the result into the requested target language: {language_name}.

Legal Text:
"{text}"

Please output a JSON object containing:
- simplified_explanation: The simplified, plain-language explanation of the clause.
- risk_explanation: Clear description of any risks, liabilities, or hidden traps the reader should be aware of.
- important_points: A list of the most critical bullet points or rights/obligations.

All text fields (simplified_explanation, risk_explanation, important_points) MUST be in the requested target language ({language_name}).
Return ONLY the valid JSON object. Do not include markdown code block syntax (like ```json) or any conversational text.
Example:
{{
  "simplified_explanation": "Simplified text...",
  "risk_explanation": "Risk text...",
  "important_points": ["Point 1", "Point 2"]
}}
"""

LANGUAGE_MAP = {
    "en": "English",
    "hi": "Hindi",
    "ta": "Tamil"
}


class TranslatorService:

    @staticmethod
    async def simplify_and_translate(text: str, target_language: str = "en") -> Dict[str, Any]:
        llm = get_llm(temperature=0.2)
        lang_name = LANGUAGE_MAP.get(target_language.lower(), "English")
        
        prompt = TRANSLATOR_PROMPT.format(text=text, language_name=lang_name)
        
        try:
            response = await llm.ainvoke([HumanMessage(content=prompt)])
            resp_content = response.content.strip()
            
            # Clean possible markdown wrap
            if resp_content.startswith("```"):
                resp_content = resp_content.split("\n", 1)[1].rsplit("\n", 1)[0].strip()
                if resp_content.startswith("json"):
                    resp_content = resp_content[4:].strip()
                    
            data = json.loads(resp_content)
        except Exception as e:
            # Fallback in case of LLM or parsing errors
            data = {
                "simplified_explanation": f"Translation failed: {str(e)[:100]}. Original text: {text[:200]}...",
                "risk_explanation": "Could not analyze document risks due to an error.",
                "important_points": ["Original text is provided.", "Please consult a legal representative."]
            }
            
        return {
            "simplified_explanation": data.get("simplified_explanation", ""),
            "risk_explanation": data.get("risk_explanation", ""),
            "important_points": data.get("important_points", []),
        }
