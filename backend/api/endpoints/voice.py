"""
JanNyaya AI — Voice Endpoints (FIXED)
- Fixed: result.disclaimer AttributeError (field doesn't exist on response model)
- Fixed: aiofiles import guard
- Fixed: voice transcription graceful fallback
"""

import os
import sys
import uuid
import tempfile

from fastapi import APIRouter, Depends, UploadFile, File, Form, HTTPException, status
from fastapi.responses import FileResponse

from utils.auth_utils import get_current_user
from schemas.legal_schemas import LegalQueryRequest
from services.legal_service import LegalService

router = APIRouter()

AI_ENGINE_PATH = os.path.normpath(
    os.path.join(os.path.dirname(__file__), '..', '..', '..', 'ai-engine')
)
sys.path.insert(0, AI_ENGINE_PATH)


@router.post("/query")
async def voice_query(
    audio:    UploadFile = File(...),
    language: str        = Form(default="en"),
    current_user: dict   = Depends(get_current_user),
):
    """
    Voice pipeline: audio → Whisper STT → RAG legal query → text response.
    """
    suffix   = ".webm" if (audio.content_type or "").startswith("audio/webm") else ".wav"
    tmp_path = os.path.join(tempfile.gettempdir(), f"voice_{uuid.uuid4().hex}{suffix}")

    try:
        content = await audio.read()

        # Write audio file (using built-in open — aiofiles not required for small files)
        with open(tmp_path, "wb") as f:
            f.write(content)

        # Transcribe
        transcript = _transcribe_audio(tmp_path, language)
        if not transcript or transcript.startswith("[") or len(transcript.strip()) < 3:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail="Could not transcribe audio. Speak clearly and try again.",
            )

        # Run through legal RAG
        query_payload = LegalQueryRequest(query=transcript, language=language)
        result = await LegalService.process_query(query_payload, current_user["user_id"])

        return {
            "transcript":        transcript,
            "answer":            result.answer,
            "legal_category":    result.legal_category,
            "sources":           [s.model_dump() for s in result.sources],
            "suggested_actions": result.suggested_actions,
            "language":          language,
            # FIXED: access disclaimer from the schema constant, not result attribute
            "disclaimer": (
                "This information is for legal awareness only. "
                "JanNyaya AI is not a lawyer. "
                "Please consult a qualified legal professional."
            ),
        }

    finally:
        if os.path.exists(tmp_path):
            try:
                os.remove(tmp_path)
            except Exception:
                pass


@router.post("/tts")
async def text_to_speech(
    text:     str  = Form(...),
    language: str  = Form(default="en"),
    current_user: dict = Depends(get_current_user),
):
    """Convert text to speech using gTTS."""
    lang_map  = {"en": "en", "hi": "hi", "ta": "ta"}
    tts_lang  = lang_map.get(language, "en")
    tmp_path  = os.path.join(tempfile.gettempdir(), f"tts_{uuid.uuid4().hex}.mp3")

    try:
        from gtts import gTTS
        tts = gTTS(text=text[:500], lang=tts_lang, slow=False)
        tts.save(tmp_path)
        return FileResponse(tmp_path, media_type="audio/mpeg", filename="response.mp3")
    except ImportError:
        raise HTTPException(status_code=501, detail="gTTS not installed. Run: pip install gTTS")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"TTS failed: {str(e)[:100]}")


def _transcribe_audio(file_path: str, language: str = "en") -> str:
    """Transcribe audio. Tries local Whisper, then OpenAI API, then returns error string."""
    # Try local whisper
    try:
        import whisper
        lang_map = {"en": "en", "hi": "hi", "ta": "ta"}
        model    = whisper.load_model("base")
        result   = model.transcribe(file_path, language=lang_map.get(language))
        return result.get("text", "").strip()
    except ImportError:
        pass
    except Exception as e:
        return f"[Whisper error: {str(e)[:60]}]"

    # Fallback: OpenAI Whisper API
    try:
        from openai import OpenAI
        from config.settings import settings
        if not settings.OPENAI_API_KEY:
            return "[Voice transcription unavailable: no Whisper/OpenAI installed]"
        client = OpenAI(api_key=settings.OPENAI_API_KEY)
        with open(file_path, "rb") as f:
            transcript = client.audio.transcriptions.create(
                model="whisper-1",
                file=f,
                language=language if language != "en" else None,
            )
        return transcript.text.strip()
    except Exception as e:
        return f"[Transcription error: {str(e)[:80]}]"
