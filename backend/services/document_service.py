"""
JanNyaya AI — Document Service
Handles document upload, storage, text extraction, and AI analysis.
"""

import sys
import os

AI_ENGINE_PATH = os.path.join(os.path.dirname(__file__), '..', '..', 'ai-engine')
sys.path.insert(0, AI_ENGINE_PATH)

from datetime import datetime
from typing import Optional, List, Dict, Any
from fastapi import UploadFile, HTTPException, status, BackgroundTasks
from bson import ObjectId

from config.database import get_documents_collection
from utils.file_utils import save_upload, extract_text, extract_text_sync
from schemas.document_schemas import DocumentUploadResponse, DocumentAnalysisResponse, FakeNoticeCheckResponse


class DocumentService:

    @staticmethod
    async def upload_document(
        file: UploadFile,
        user_id: str,
        case_id: Optional[str],
        background_tasks: BackgroundTasks,
    ) -> DocumentUploadResponse:
        """Save file and kick off background analysis."""
        storage_path, unique_name, file_size = await save_upload(file, user_id)
        ext = unique_name.rsplit(".", 1)[-1].lower()

        doc = {
            "user_id": user_id,
            "case_id": case_id,
            "file_name": unique_name,
            "original_name": file.filename,
            "file_type": ext,
            "file_size": file_size,
            "storage_path": storage_path,
            "analysis_status": "pending",
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow(),
        }

        docs_col = get_documents_collection()
        result = await docs_col.insert_one(doc)
        document_id = str(result.inserted_id)

        # Kick off background analysis
        background_tasks.add_task(
            DocumentService._analyze_in_background,
            document_id,
            storage_path,
            ext,
        )

        return DocumentUploadResponse(
            document_id=document_id,
            file_name=file.filename,
            file_type=ext,
            file_size=file_size,
        )

    @staticmethod
    async def _analyze_in_background(
        document_id: str,
        storage_path: str,
        file_type: str,
    ) -> None:
        """Background task: extract text + run AI analysis."""
        docs_col = get_documents_collection()
        try:
            await docs_col.update_one(
                {"_id": ObjectId(document_id)},
                {"$set": {"analysis_status": "processing", "updated_at": datetime.utcnow()}}
            )

            # Extract text (async — non-blocking)
            text = await extract_text(storage_path, file_type)
            if not text or len(text) < 20:
                await docs_col.update_one(
                    {"_id": ObjectId(document_id)},
                    {"$set": {"analysis_status": "failed", "updated_at": datetime.utcnow()}}
                )
                return

            # Detect document type
            doc_type = DocumentService._detect_doc_type(text)

            # Run AI analysis
            try:
                from document_processing.analyzer import analyze_document
                analysis = await analyze_document(text, doc_type)
            except Exception:
                analysis = {"analysis_status": "failed", "summary": "AI analysis unavailable."}

            # Run fake notice check if relevant
            fake_result = None
            if doc_type in ("legal_notice", "notice", "unknown"):
                try:
                    from document_processing.analyzer import detect_fake_notice
                    fake_result = await detect_fake_notice(text)
                except Exception:
                    pass

            update = {
                "extracted_text": text[:10000],   # cap storage
                "document_type": doc_type,
                "summary": analysis.get("summary"),
                "overall_risk": analysis.get("overall_risk"),
                "risk_items": analysis.get("risk_items", []),
                "key_clauses": analysis.get("safe_clauses", [])[:5],
                "analysis_status": analysis.get("analysis_status", "completed"),
                "updated_at": datetime.utcnow(),
            }
            if fake_result:
                update["is_fake_notice"] = fake_result.get("is_likely_fake", False)
                update["fake_notice_confidence"] = fake_result.get("confidence", 0.0)
                update["fake_notice_reasons"] = fake_result.get("red_flags", [])

            await docs_col.update_one({"_id": ObjectId(document_id)}, {"$set": update})

        except Exception as e:
            await docs_col.update_one(
                {"_id": ObjectId(document_id)},
                {"$set": {"analysis_status": "failed", "updated_at": datetime.utcnow()}}
            )

    @staticmethod
    def _detect_doc_type(text: str) -> str:
        """Heuristically detect document type from extracted text."""
        text_lower = text.lower()
        if any(k in text_lower for k in ["rental agreement", "lease agreement", "rent agreement"]):
            return "rental_agreement"
        if any(k in text_lower for k in ["employment contract", "appointment letter", "offer letter"]):
            return "employment_contract"
        if any(k in text_lower for k in ["legal notice", "advocate", "notice is hereby given"]):
            return "legal_notice"
        if any(k in text_lower for k in ["first information report", "fir no", "police station"]):
            return "fir"
        if any(k in text_lower for k in ["sale deed", "sale agreement", "property sale"]):
            return "sale_deed"
        if any(k in text_lower for k in ["affidavit", "sworn statement", "deponent"]):
            return "affidavit"
        return "general_document"

    @staticmethod
    async def get_document(document_id: str, user_id: str) -> Dict[str, Any]:
        docs_col = get_documents_collection()
        doc = await docs_col.find_one({
            "_id": ObjectId(document_id),
            "user_id": user_id,
        })
        if not doc:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Document not found.")
        doc["id"] = str(doc.pop("_id"))
        return doc

    @staticmethod
    async def list_documents(
        user_id: str,
        case_id: Optional[str] = None,
        page: int = 1,
        page_size: int = 20,
    ) -> Dict[str, Any]:
        docs_col = get_documents_collection()
        query: Dict = {"user_id": user_id}
        if case_id:
            query["case_id"] = case_id

        total = await docs_col.count_documents(query)
        cursor = docs_col.find(query).sort("created_at", -1).skip((page - 1) * page_size).limit(page_size)
        docs = []
        async for doc in cursor:
            doc["id"] = str(doc.pop("_id"))
            docs.append(doc)

        return {"documents": docs, "total": total}

    @staticmethod
    async def delete_document(document_id: str, user_id: str) -> None:
        docs_col = get_documents_collection()
        result = await docs_col.delete_one({"_id": ObjectId(document_id), "user_id": user_id})
        if result.deleted_count == 0:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Document not found.")
