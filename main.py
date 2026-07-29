"""
JanNyaya AI — FastAPI Application Entry Point (FIXED)
- Added /api/health/ai endpoint
- Better startup logging with DB + AI status
- Graceful handling of missing packages at import time
"""

import sys
import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.trustedhost import TrustedHostMiddleware
from contextlib import asynccontextmanager

from config.settings import settings
from config.database import connect_db, disconnect_db
from api.routes import router as api_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    # ── Startup ───────────────────────────────────────────────────────────────
    try:
        await connect_db()
        print("✅ MongoDB connected")
    except Exception as e:
        print(f"⚠️  MongoDB connection failed: {e}")
        print("   Make sure MongoDB is running: mongod --dbpath C:\\data\\db")

    # ── Auto-ingest knowledge base into in-memory RAG store ──────────────────
    try:
        import asyncio
        ai_path = os.path.normpath(
            os.path.join(os.path.dirname(__file__), '..', 'ai-engine')
        )
        emb_path = os.path.join(ai_path, 'embeddings')
        for p in [ai_path, emb_path]:
            if p not in sys.path:
                sys.path.insert(0, p)

        def _run_ingest():
            from embeddings.ingest import ingest_knowledge_base
            ingest_knowledge_base()

        await asyncio.to_thread(_run_ingest)
        print("✅ Legal knowledge base loaded into RAG store")
    except Exception as e:
        print(f"⚠️  Knowledge base ingest failed: {e}")

    # ── Check AI config ───────────────────────────────────────────────────────
    if settings.LLM_PROVIDER == "groq" and (
        not settings.GROQ_API_KEY or settings.GROQ_API_KEY.startswith("gsk_your")
    ):
        print("⚠️  GROQ_API_KEY not set — AI features need configuration")
        print("   Get free key: https://console.groq.com  →  edit backend/.env")
    elif settings.LLM_PROVIDER == "openai" and not settings.OPENAI_API_KEY:
        print("⚠️  OPENAI_API_KEY not set — switch to LLM_PROVIDER=groq for free usage")
    else:
        print(f"✅ LLM configured: {settings.LLM_PROVIDER} / {settings.LLM_MODEL}")

    print(f"🚀 JanNyaya AI started — {settings.APP_ENV} mode")
    print(f"   Docs: http://localhost:8000/docs")

    yield

    # ── Shutdown ──────────────────────────────────────────────────────────────
    await disconnect_db()
    print("🛑 JanNyaya AI stopped")


app = FastAPI(
    title="JanNyaya AI API",
    description=(
        "Intelligent Legal Empowerment and Crisis Support Platform. "
        "AI-powered legal rights assistant for every Indian citizen."
    ),
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan,
)

# ── Middleware ─────────────────────────────────────────────────────────────────

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.add_middleware(
    TrustedHostMiddleware,
    allowed_hosts=settings.ALLOWED_HOSTS,
)

# ── Routers ───────────────────────────────────────────────────────────────────

app.include_router(api_router, prefix="/api/v1")


# ── Health Endpoints ──────────────────────────────────────────────────────────

@app.get("/", tags=["Health"])
async def root():
    return {
        "service": "JanNyaya AI",
        "status":  "running",
        "version": "1.0.0",
        "message": "⚖️ Justice for Every Person",
        "docs":    "http://localhost:8000/docs",
    }


@app.get("/health", tags=["Health"])
async def health_check():
    return {"status": "healthy", "environment": settings.APP_ENV}


@app.get("/api/health/ai", tags=["Health"])
async def ai_health_check():
    """Test AI connectivity — returns model info or config error."""
    from config.settings import settings
    if settings.LLM_PROVIDER == "groq":
        key = settings.GROQ_API_KEY
        if not key or key.startswith("gsk_your"):
            return {
                "status":   "configuration_error",
                "provider": "groq",
                "model":    settings.LLM_MODEL,
                "error":    "GROQ_API_KEY is not set",
                "help":     "Get a free key at https://console.groq.com then add it to backend/.env",
            }
    elif settings.LLM_PROVIDER == "openai":
        if not settings.OPENAI_API_KEY:
            return {
                "status":   "configuration_error",
                "provider": "openai",
                "error":    "OPENAI_API_KEY is not set",
                "help":     "Add OPENAI_API_KEY to backend/.env or switch to LLM_PROVIDER=groq",
            }

    # Key is set — do a live test
    import sys, os
    ai_engine = os.path.normpath(os.path.join(os.path.dirname(__file__), '..', 'ai-engine'))
    llm_dir   = os.path.join(ai_engine, 'llm')
    for p in [ai_engine, llm_dir]:
        if p not in sys.path:
            sys.path.insert(0, p)

    try:
        from llm.llm_client import check_ai_connection
        return await check_ai_connection()
    except Exception as e:
        return {
            "status": "configuration_error",
            "error":  str(e),
            "help":   "Check backend/.env configuration",
        }
