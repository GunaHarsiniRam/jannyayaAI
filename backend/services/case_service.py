"""
JanNyaya AI — Case Management Service
"""

from datetime import datetime
from typing import Optional, Dict, Any
from fastapi import HTTPException, status
from bson import ObjectId

from config.database import get_cases_collection
from schemas.case_schemas import CreateCaseRequest, UpdateCaseRequest, AddTimelineEventRequest


class CaseService:

    @staticmethod
    async def create_case(payload: CreateCaseRequest, user_id: str) -> Dict[str, Any]:
        cases = get_cases_collection()
        doc = {
            "user_id": user_id,
            "title": payload.title,
            "description": payload.description,
            "category": payload.category,
            "sub_category": payload.sub_category,
            "location": payload.location,
            "status": "open",
            "priority": "medium",
            "timeline": [],
            "documents": [],
            "tags": payload.tags,
            "notes": None,
            "ai_analysis": None,
            "navigation_steps": None,
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow(),
        }
        result = await cases.insert_one(doc)
        doc["id"] = str(result.inserted_id)
        doc.pop("_id", None)
        return doc

    @staticmethod
    async def get_case(case_id: str, user_id: str) -> Dict[str, Any]:
        cases = get_cases_collection()
        case = await cases.find_one({"_id": ObjectId(case_id), "user_id": user_id})
        if not case:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Case not found.")
        case["id"] = str(case.pop("_id"))
        return case

    @staticmethod
    async def list_cases(
        user_id: str,
        page: int = 1,
        page_size: int = 10,
        status_filter: Optional[str] = None,
        category_filter: Optional[str] = None,
    ) -> Dict[str, Any]:
        cases = get_cases_collection()
        query: Dict = {"user_id": user_id}
        if status_filter:
            query["status"] = status_filter
        if category_filter:
            query["category"] = category_filter

        total = await cases.count_documents(query)
        cursor = cases.find(query).sort("updated_at", -1).skip((page - 1) * page_size).limit(page_size)
        case_list = []
        async for case in cursor:
            case["id"] = str(case.pop("_id"))
            case_list.append(case)

        return {"cases": case_list, "total": total, "page": page, "page_size": page_size}

    @staticmethod
    async def update_case(
        case_id: str,
        payload: UpdateCaseRequest,
        user_id: str,
    ) -> Dict[str, Any]:
        cases = get_cases_collection()
        updates = {k: v for k, v in payload.model_dump().items() if v is not None}
        updates["updated_at"] = datetime.utcnow()

        result = await cases.update_one(
            {"_id": ObjectId(case_id), "user_id": user_id},
            {"$set": updates},
        )
        if result.matched_count == 0:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Case not found.")
        return await CaseService.get_case(case_id, user_id)

    @staticmethod
    async def delete_case(case_id: str, user_id: str) -> None:
        cases = get_cases_collection()
        result = await cases.delete_one({"_id": ObjectId(case_id), "user_id": user_id})
        if result.deleted_count == 0:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Case not found.")

    @staticmethod
    async def add_timeline_event(
        case_id: str,
        payload: AddTimelineEventRequest,
        user_id: str,
    ) -> Dict[str, Any]:
        cases = get_cases_collection()
        event = {
            "date": payload.date,
            "event": payload.event,
            "description": payload.description,
            "evidence": payload.evidence,
        }
        result = await cases.update_one(
            {"_id": ObjectId(case_id), "user_id": user_id},
            {"$push": {"timeline": event}, "$set": {"updated_at": datetime.utcnow()}},
        )
        if result.matched_count == 0:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Case not found.")
        return await CaseService.get_case(case_id, user_id)

    @staticmethod
    async def get_user_stats(user_id: str) -> Dict[str, Any]:
        from config.database import get_documents_collection, get_conversations_collection
        cases = get_cases_collection()
        docs = get_documents_collection()
        convos = get_conversations_collection()

        total_cases = await cases.count_documents({"user_id": user_id})
        open_cases = await cases.count_documents({"user_id": user_id, "status": "open"})
        total_docs = await docs.count_documents({"user_id": user_id})
        total_convos = await convos.count_documents({"user_id": user_id})

        return {
            "total_cases": total_cases,
            "open_cases": open_cases,
            "documents_uploaded": total_docs,
            "conversations": total_convos,
        }
