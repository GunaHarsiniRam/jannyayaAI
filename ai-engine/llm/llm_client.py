"""
JanNyaya AI — LLM Client (FIXED: SSL bypass for corporate/proxy networks)
"""

import os
import sys
import ssl

# ── SSL FIX: disable cert verification for corporate proxy / antivirus ────────
# This is required when your network intercepts HTTPS traffic
ssl._create_default_https_context = ssl._create_unverified_context
os.environ["CURL_CA_BUNDLE"]              = ""
os.environ["REQUESTS_CA_BUNDLE"]          = ""
os.environ["SSL_CERT_FILE"]               = ""
os.environ["HF_HUB_DISABLE_SSL_VERIFICATION"] = "1"
os.environ["TOKENIZERS_PARALLELISM"]      = "false"
os.environ["GRPC_DEFAULT_SSL_ROOTS_FILE_PATH"] = ""

try:
    import urllib3
    urllib3.disable_warnings()
except Exception:
    pass

# ── Patch httpx (used by Groq/OpenAI SDKs) ───────────────────────────────────
try:
    import httpx
    _orig_client_init = httpx.AsyncClient.__init__

    def _patched_async_client_init(self, *args, **kwargs):
        kwargs.setdefault("verify", False)
        _orig_client_init(self, *args, **kwargs)

    httpx.AsyncClient.__init__ = _patched_async_client_init

    _orig_sync_init = httpx.Client.__init__

    def _patched_sync_client_init(self, *args, **kwargs):
        kwargs.setdefault("verify", False)
        _orig_sync_init(self, *args, **kwargs)

    httpx.Client.__init__ = _patched_sync_client_init
except Exception as e:
    print(f"[SSL] httpx patch failed: {e}")

# ─────────────────────────────────────────────────────────────────────────────

sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', '..', 'backend'))

from typing import Optional, List, Dict, Any
from langchain_core.messages import HumanMessage, SystemMessage, AIMessage
from config.settings import settings


def get_llm(temperature: Optional[float] = None, max_tokens: Optional[int] = None):
    temp   = temperature if temperature is not None else settings.LLM_TEMPERATURE
    tokens = max_tokens  if max_tokens  is not None else settings.LLM_MAX_TOKENS
    provider = settings.LLM_PROVIDER.lower()

    if provider == "groq":
        if not settings.GROQ_API_KEY or settings.GROQ_API_KEY.startswith("gsk_your"):
            raise ValueError(
                "GROQ_API_KEY is not set. "
                "Get a free key at https://console.groq.com and add it to backend/.env"
            )
        try:
            from langchain_groq import ChatGroq
        except ImportError:
            raise ImportError("Run: pip install langchain-groq")

        # Create Groq client with SSL verification disabled
        import httpx
        http_client = httpx.AsyncClient(verify=False)

        return ChatGroq(
            model=settings.LLM_MODEL,
            temperature=temp,
            max_tokens=tokens,
            api_key=settings.GROQ_API_KEY,
            http_async_client=http_client,
        )

    elif provider == "openai":
        if not settings.OPENAI_API_KEY or settings.OPENAI_API_KEY.startswith("sk-your"):
            raise ValueError(
                "OPENAI_API_KEY is not set. "
                "Add to backend/.env or switch LLM_PROVIDER=groq"
            )
        try:
            from langchain_openai import ChatOpenAI
        except ImportError:
            raise ImportError("Run: pip install langchain-openai")

        import httpx
        http_client = httpx.AsyncClient(verify=False)

        return ChatOpenAI(
            model=settings.LLM_MODEL,
            temperature=temp,
            max_tokens=tokens,
            api_key=settings.OPENAI_API_KEY,
            http_async_client=http_client,
        )

    else:
        raise ValueError(f"Unsupported LLM_PROVIDER: '{provider}'. Use groq | openai")


def build_messages(
    system_prompt: str,
    human_message: str,
    history: Optional[List[Dict[str, str]]] = None,
) -> List:
    messages = [SystemMessage(content=system_prompt)]
    if history:
        for msg in history[-6:]:
            role    = msg.get("role", "user")
            content = msg.get("content", "")
            if role == "user":
                messages.append(HumanMessage(content=content))
            elif role == "assistant":
                messages.append(AIMessage(content=content))
    messages.append(HumanMessage(content=human_message))
    return messages


async def check_ai_connection() -> Dict[str, Any]:
    """Test AI connection — used by health endpoint."""
    try:
        llm      = get_llm(temperature=0, max_tokens=10)
        response = await llm.ainvoke([HumanMessage(content="Say OK")])
        return {
            "status":        "AI connected",
            "provider":      settings.LLM_PROVIDER,
            "model":         settings.LLM_MODEL,
            "test_response": response.content,
        }
    except ValueError as e:
        return {"status": "configuration_error", "error": str(e)}
    except Exception as e:
        return {"status": "connection_error", "error": str(e)[:300]}
