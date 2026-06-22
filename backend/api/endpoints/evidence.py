"""
JanNyaya AI — Evidence Vault Endpoints
POST /api/v1/evidence/upload
GET  /api/v1/evidence/{case_id}
GET  /api/v1/evidence/item/{evidence_id}
DELETE /api/v1/evidence/item/{evidence_id}
"""

import os
import uuid
from typing import Optional

from fastapi import APIRouter, Depends, UploadFile, File, Form, HTTPException, status
from services.evidence_service import EvidenceService
from utils.auth_utils import get_current_user
from config.settings import settings

router = APIRouter()

ALLOWED_EXTENSIONS = {
    "pdf", "doc", "docx", "txt",
    "jpg", "jpeg", "png", "gif", "webp",
    "mp3", "wav", "webm", "m4a", "ogg",
}
MAX_FILE_SIZE_MB = 20


@router.post("/upload", response_model=dict, status_code=status.HTTP_201_CREATED)
async def upload_evidence(
    file: UploadFile = File(...),
    case_id: str = Form(...),
    current_user: dict = Depends(get_current_user),
):
    """Upload a file as evidence. AI will classify, summarize, and score importance."""
    ext = (file.filename or "").rsplit(".", 1)[-1].lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail=f"File type '.{ext}' not allowed. Allowed: {', '.join(sorted(ALLOWED_EXTENSIONS))}",
        )

    content = await file.read()
    if len(content) > MAX_FILE_SIZE_MB * 1024 * 1024:
        raise HTTPException(status_code=413, detail=f"File exceeds {MAX_FILE_SIZE_MB}MB limit.")

    # Persist to upload directory
    upload_dir = os.path.join(settings.LOCAL_UPLOAD_DIR, current_user["user_id"])
    os.makedirs(upload_dir, exist_ok=True)
    safe_name = f"{uuid.uuid4().hex}.{ext}"
    file_path = os.path.join(upload_dir, safe_name)
    with open(file_path, "wb") as f:
        f.write(content)

    result = await EvidenceService.analyze_and_store_evidence(
        file_path=file_path,
        file_name=file.filename or safe_name,
        file_type=ext,
        case_id=case_id,
        user_id=current_user["user_id"],
    )
    return result


@router.get("/{case_id}", response_model=list)
async def list_evidence(
    case_id: str,
    current_user: dict = Depends(get_current_user),
):
    """List all evidence files for a specific case."""
    return await EvidenceService.list_evidence(case_id, current_user["user_id"])


@router.get("/item/{evidence_id}", response_model=dict)
async def get_evidence_item(
    evidence_id: str,
    current_user: dict = Depends(get_current_user),
):
    """Get details of a single evidence item."""
    from config.database import get_evidence_collection
    from bson import ObjectId
    evidence = get_evidence_collection()
    try:
        doc = await evidence.find_one({"_id": ObjectId(evidence_id), "user_id": current_user["user_id"]})
    except Exception:
        doc = None
    if not doc:
        raise HTTPException(status_code=404, detail="Evidence not found.")
    doc["id"] = str(doc.pop("_id"))
    return doc


@router.delete("/item/{evidence_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_evidence(
    evidence_id: str,
    current_user: dict = Depends(get_current_user),
):
    """Delete an evidence item."""
    from config.database import get_evidence_collection
    from bson import ObjectId
    evidence = get_evidence_collection()
    try:
        result = await evidence.delete_one({"_id": ObjectId(evidence_id), "user_id": current_user["user_id"]})
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid evidence ID.")
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Evidence not found.")
