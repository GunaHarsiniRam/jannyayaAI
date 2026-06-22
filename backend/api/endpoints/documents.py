"""
JanNyaya AI — Document Endpoints (FIXED)
- Route ordering bug fixed: list route BEFORE /{document_id}
- scan-text moved to unambiguous path
"""

from typing import Optional
from fastapi import APIRouter, Depends, UploadFile, File, Form, BackgroundTasks, Query, status, HTTPException
from schemas.document_schemas import (
    DocumentUploadResponse, DocumentAnalysisResponse,
    DocumentListResponse, FakeNoticeCheckResponse,
)
from schemas.legal_schemas import RiskScanRequest
from services.document_service import DocumentService
from services.legal_service import LegalService
from utils.auth_utils import get_current_user

router = APIRouter()


# ── FIXED: List route MUST come before /{document_id} ─────────────────────────
@router.get("/", response_model=DocumentListResponse)
async def list_documents(
    case_id:   Optional[str] = Query(default=None),
    page:      int           = Query(default=1,  ge=1),
    page_size: int           = Query(default=20, ge=1, le=100),
    current_user: dict = Depends(get_current_user),
):
    """List all documents for the authenticated user."""
    result = await DocumentService.list_documents(
        user_id=current_user["user_id"],
        case_id=case_id,
        page=page,
        page_size=page_size,
    )
    return DocumentListResponse(**result)


@router.post("/upload", response_model=DocumentUploadResponse, status_code=status.HTTP_201_CREATED)
async def upload_document(
    background_tasks: BackgroundTasks,
    file:    UploadFile       = File(...),
    case_id: Optional[str]   = Form(default=None),
    current_user: dict = Depends(get_current_user),
):
    """Upload a legal document. AI analysis runs in background."""
    return await DocumentService.upload_document(
        file=file,
        user_id=current_user["user_id"],
        case_id=case_id,
        background_tasks=background_tasks,
    )


@router.post("/scan-text")
async def scan_text_document(
    payload: RiskScanRequest,
    current_user: dict = Depends(get_current_user),
):
    """Scan pasted document text for risks — no file upload needed."""
    result = await LegalService.risk_scan(payload)
    return result.model_dump()


# ── FIXED: document_id routes AFTER fixed paths ───────────────────────────────
@router.get("/{document_id}", response_model=DocumentAnalysisResponse)
async def get_document_analysis(
    document_id: str,
    current_user: dict = Depends(get_current_user),
):
    """Get a document and its AI analysis results."""
    doc = await DocumentService.get_document(document_id, current_user["user_id"])
    return DocumentAnalysisResponse(
        document_id=doc["id"],
        file_name=doc.get("original_name", doc.get("file_name", "")),
        document_type=doc.get("document_type"),
        summary=doc.get("summary"),
        key_clauses=doc.get("key_clauses"),
        risk_items=doc.get("risk_items"),
        overall_risk=doc.get("overall_risk"),
        analysis_status=doc.get("analysis_status", "pending"),
        is_fake_notice=doc.get("is_fake_notice"),
        fake_notice_confidence=doc.get("fake_notice_confidence"),
        fake_notice_reasons=doc.get("fake_notice_reasons"),
    )


@router.delete("/{document_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_document(
    document_id: str,
    current_user: dict = Depends(get_current_user),
):
    """Delete a document."""
    await DocumentService.delete_document(document_id, current_user["user_id"])


@router.post("/{document_id}/fake-check", response_model=FakeNoticeCheckResponse)
async def check_fake_notice(
    document_id: str,
    current_user: dict = Depends(get_current_user),
):
    """Run fake/fraud detection on an uploaded document."""
    doc  = await DocumentService.get_document(document_id, current_user["user_id"])
    text = doc.get("extracted_text", "")
    if not text:
        raise HTTPException(
            status_code=400,
            detail="Document text not yet extracted. Please try again in a moment.",
        )

    import sys, os
    sys.path.insert(0, os.path.normpath(
        os.path.join(os.path.dirname(__file__), '..', '..', '..', 'ai-engine')
    ))
    from document_processing.analyzer import detect_fake_notice
    result = await detect_fake_notice(text)

    return FakeNoticeCheckResponse(
        is_likely_fake=result.get("is_likely_fake", False),
        confidence=result.get("confidence", 0.5),
        red_flags=result.get("red_flags", []),
        missing_elements=result.get("missing_elements", []),
        recommendation=result.get("recommendation", "Consult a legal professional."),
    )
