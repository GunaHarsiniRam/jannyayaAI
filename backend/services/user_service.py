"""
JanNyaya AI — User Profile Service
"""

from datetime import datetime
from typing import Dict, Any
from fastapi import HTTPException, status
from bson import ObjectId

from config.database import get_users_collection
from schemas.user_schemas import UpdateProfileRequest, UserProfileResponse
from utils.auth_utils import hash_password, verify_password


class UserService:

    @staticmethod
    async def get_profile(user_id: str) -> UserProfileResponse:
        users = get_users_collection()
        user = await users.find_one({"_id": ObjectId(user_id)})
        if not user:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found.")
        return UserProfileResponse(
            id=str(user["_id"]),
            name=user["name"],
            email=user["email"],
            language_preference=user.get("language_preference", "en"),
            phone=user.get("phone"),
            is_active=user.get("is_active", True),
            role=user.get("role", "user"),
            created_at=user["created_at"],
            last_login=user.get("last_login"),
        )

    @staticmethod
    async def update_profile(user_id: str, payload: UpdateProfileRequest) -> UserProfileResponse:
        users = get_users_collection()
        updates = {k: v for k, v in payload.model_dump().items() if v is not None}
        if not updates:
            return await UserService.get_profile(user_id)
        updates["updated_at"] = datetime.utcnow()
        await users.update_one({"_id": ObjectId(user_id)}, {"$set": updates})
        return await UserService.get_profile(user_id)

    @staticmethod
    async def change_password(user_id: str, current_password: str, new_password: str) -> None:
        users = get_users_collection()
        user = await users.find_one({"_id": ObjectId(user_id)})
        if not user:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found.")
        if not verify_password(current_password, user["hashed_password"]):
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Current password is incorrect.")
        await users.update_one(
            {"_id": ObjectId(user_id)},
            {"$set": {"hashed_password": hash_password(new_password), "updated_at": datetime.utcnow()}}
        )
