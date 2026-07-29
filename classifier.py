"""
JanNyaya AI — NLP Intent and Category Classifier
Classifies user queries into legal categories using keyword + LLM-based classification.
"""

import os
import sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', '..', 'backend'))
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))

from typing import Dict, Tuple
import re


LEGAL_CATEGORY_MAP = {
    "criminal": {
        "keywords": ["police", "arrest", "fir", "crime", "criminal", "jail", "bail",
                     "murder", "theft", "robbery", "assault", "case registered", "accused"],
        "label": "Criminal Law",
        "icon": "🚔",
    },
    "property": {
        "keywords": ["property", "land", "house", "flat", "apartment", "tenant",
                     "landlord", "rent", "lease", "encroachment", "ownership", "registry"],
        "label": "Property & Rental Law",
        "icon": "🏠",
    },
    "labour": {
        "keywords": ["job", "work", "employee", "employer", "salary", "wage",
                     "fired", "dismiss", "termination", "labour", "pf", "esi", "bonus"],
        "label": "Labour & Employment Law",
        "icon": "👷",
    },
    "consumer": {
        "keywords": ["product", "service", "refund", "defect", "fraud", "cheating",
                     "company", "online", "e-commerce", "warranty", "consumer"],
        "label": "Consumer Rights",
        "icon": "🛒",
    },
    "family": {
        "keywords": ["divorce", "marriage", "custody", "child", "maintenance",
                     "dowry", "domestic", "spouse", "alimony", "adoption"],
        "label": "Family Law",
        "icon": "👨‍👩‍👧",
    },
    "constitutional": {
        "keywords": ["rights", "fundamental", "constitution", "discrimination",
                     "equality", "freedom", "liberty", "article", "writ", "petition"],
        "label": "Constitutional Rights",
        "icon": "⚖️",
    },
    "civil": {
        "keywords": ["contract", "agreement", "dispute", "money", "loan",
                     "recovery", "cheque bounce", "civil", "suit"],
        "label": "Civil Law",
        "icon": "📋",
    },
}


def classify_legal_intent(query: str) -> Tuple[str, str, float]:
    """
    Classify the legal intent of a user query.
    Returns (category_key, category_label, confidence).
    """
    query_lower = query.lower()
    scores: Dict[str, float] = {}

    for category_key, category_data in LEGAL_CATEGORY_MAP.items():
        keywords = category_data["keywords"]
        matches = sum(1 for kw in keywords if kw in query_lower)
        if matches > 0:
            scores[category_key] = matches / len(keywords)

    if not scores:
        return "general", "General Legal", 0.3

    best_category = max(scores, key=scores.get)
    confidence = min(scores[best_category] * 5, 1.0)   # scale up

    return (
        best_category,
        LEGAL_CATEGORY_MAP[best_category]["label"],
        round(confidence, 2),
    )


def detect_language(text: str) -> str:
    """Simple heuristic language detection."""
    # Hindi Unicode range: \u0900-\u097F
    hindi_chars = len(re.findall(r'[\u0900-\u097F]', text))
    # Tamil Unicode range: \u0B80-\u0BFF
    tamil_chars = len(re.findall(r'[\u0B80-\u0BFF]', text))

    total = len(text)
    if total == 0:
        return "en"
    if hindi_chars / total > 0.1:
        return "hi"
    if tamil_chars / total > 0.1:
        return "ta"
    return "en"


def extract_entities(text: str) -> Dict[str, list]:
    """
    Simple entity extraction using regex patterns.
    Returns dict with entity types and values.
    """
    entities = {
        "dates": [],
        "amounts": [],
        "locations": [],
        "legal_sections": [],
    }

    # Dates
    date_patterns = [
        r'\b\d{1,2}[/-]\d{1,2}[/-]\d{2,4}\b',
        r'\b(?:January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{4}\b',
        r'\b\d{4}\b',
    ]
    for pattern in date_patterns:
        entities["dates"].extend(re.findall(pattern, text, re.IGNORECASE))

    # Amounts
    amount_patterns = [r'Rs\.?\s*[\d,]+', r'₹\s*[\d,]+', r'\d+\s*(?:lakh|lakhs|crore|thousand)']
    for pattern in amount_patterns:
        entities["amounts"].extend(re.findall(pattern, text, re.IGNORECASE))

    # IPC/CrPC/Act sections
    section_patterns = [
        r'[Ss]ection\s*\d+[A-Za-z]?',
        r'IPC\s*\d+',
        r'CrPC\s*\d+',
        r'Article\s*\d+',
    ]
    for pattern in section_patterns:
        entities["legal_sections"].extend(re.findall(pattern, text))

    # Deduplicate
    for key in entities:
        entities[key] = list(set(entities[key]))[:5]

    return entities
