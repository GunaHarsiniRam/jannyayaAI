"""
JanNyaya AI — File Utilities (FIXED)
- Removed aiofiles dependency (use built-in open for sync write, async wrapper for async)
- Guards for missing pypdf / python-docx / pytesseract
- asyncio.to_thread for blocking extraction in async context
"""

import os
import uuid
import asyncio
from pathlib import Path
from typing import Tuple
from fastapi import UploadFile, HTTPException, status
from config.settings import settings

ALLOWED_TYPES = {
    "application/pdf":  "pdf",
    "application/msword": "doc",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx",
    "text/plain":  "txt",
    "image/jpeg":  "jpg",
    "image/png":   "png",
    "image/tiff":  "tiff",
}

MAX_FILE_SIZE_BYTES = 20 * 1024 * 1024   # 20 MB


def validate_file(file: UploadFile) -> str:
    content_type = file.content_type or ""
    # Normalise: some browsers send charset suffix
    ct = content_type.split(";")[0].strip()
    if ct not in ALLOWED_TYPES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unsupported file type: {ct}. Allowed: PDF, DOC, DOCX, TXT, JPG, PNG",
        )
    return ALLOWED_TYPES[ct]


async def save_upload(file: UploadFile, user_id: str) -> Tuple[str, str, int]:
    """Save uploaded file. Returns (path, unique_name, size_bytes)."""
    ext         = validate_file(file)
    unique_name = f"{uuid.uuid4().hex}.{ext}"

    # Resolve upload dir relative to backend/ CWD
    upload_dir = settings.LOCAL_UPLOAD_DIR
    if not os.path.isabs(upload_dir):
        upload_dir = os.path.normpath(os.path.join(os.getcwd(), upload_dir))

    user_dir = Path(upload_dir) / user_id
    user_dir.mkdir(parents=True, exist_ok=True)
    file_path = user_dir / unique_name

    content = await file.read()
    if len(content) > MAX_FILE_SIZE_BYTES:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail="File too large. Maximum 20 MB.",
        )

    # Write synchronously (fast for files up to 20 MB, no aiofiles needed)
    with open(file_path, "wb") as f:
        f.write(content)

    return str(file_path), unique_name, len(content)


def _extract_text_sync(file_path: str, file_type: str) -> str:
    """Blocking text extraction — call via asyncio.to_thread."""
    if file_type == "pdf":
        try:
            from pypdf import PdfReader
            reader = PdfReader(file_path)
            return "".join(p.extract_text() or "" for p in reader.pages).strip()
        except ImportError:
            return "[PDF extraction unavailable: pypdf not installed]"
        except Exception as e:
            return f"[PDF error: {e}]"

    elif file_type in ("doc", "docx"):
        try:
            from docx import Document
            doc = Document(file_path)
            return "\n".join(p.text for p in doc.paragraphs if p.text.strip()).strip()
        except ImportError:
            return "[DOCX extraction unavailable: python-docx not installed]"
        except Exception as e:
            return f"[DOCX error: {e}]"

    elif file_type in ("jpg", "jpeg", "png", "tiff"):
        try:
            import pytesseract
            from PIL import Image
            return pytesseract.image_to_string(Image.open(file_path)).strip()
        except ImportError:
            return "[OCR unavailable: pytesseract not installed]"
        except Exception as e:
            return f"[OCR error: {e}]"

    elif file_type == "txt":
        try:
            with open(file_path, encoding="utf-8", errors="ignore") as f:
                return f.read().strip()
        except Exception as e:
            return f"[Text read error: {e}]"

    return ""


async def extract_text(file_path: str, file_type: str) -> str:
    """Async wrapper — runs blocking extraction in a thread pool."""
    return await asyncio.to_thread(_extract_text_sync, file_path, file_type)


# Sync version for backward compatibility
def extract_text_sync(file_path: str, file_type: str) -> str:
    return _extract_text_sync(file_path, file_type)
