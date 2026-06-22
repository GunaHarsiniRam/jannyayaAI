"""
JanNyaya AI — Central API Router
Aggregates all feature routers under /api/v1
"""

from fastapi import APIRouter

from api.endpoints import (
    auth,
    users,
    legal_assistant,
    documents,
    cases,
    wellness,
    voice,
    interview,
    evidence,
    companion,
)

router = APIRouter()

# ─── Existing Feature Routers ─────────────────────────────────────────────────
router.include_router(auth.router,            prefix="/auth",           tags=["Authentication"])
router.include_router(users.router,           prefix="/users",          tags=["Users"])
router.include_router(legal_assistant.router, prefix="/legal",          tags=["Legal Assistant"])
router.include_router(documents.router,       prefix="/documents",      tags=["Document Analysis"])
router.include_router(cases.router,           prefix="/cases",          tags=["Case Management"])
router.include_router(wellness.router,        prefix="/wellness",       tags=["Mental Wellness"])
router.include_router(voice.router,           prefix="/voice",          tags=["Voice Assistant"])

# ─── New Companion Feature Routers ────────────────────────────────────────────
router.include_router(interview.router,       prefix="/interview",      tags=["AI Legal Interview"])
router.include_router(evidence.router,        prefix="/evidence",       tags=["Evidence Vault"])
router.include_router(companion.router,       prefix="/companion",      tags=["Companion Features"])
