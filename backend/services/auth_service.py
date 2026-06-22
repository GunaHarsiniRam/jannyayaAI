"""
JanNyaya AI — Authentication Service
Handles user registration, login, and token management.
"""

from datetime import datetime
from fastapi import HTTPException, status
from config.database import get_users_collection
from schemas.auth_schemas import UserRegisterRequest, UserLoginRequest, TokenResponse
from utils.auth_utils import hash_password, verify_password, create_access_token, create_refresh_token, decode_token
from bson import ObjectId


class AuthService:

    @staticmethod
    async def register(payload: UserRegisterRequest) -> TokenResponse:
        users = get_users_collection()

        # Check duplicate email
        existing = await users.find_one({"email": payload.email})
        if existing:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="An account with this email already exists.",
            )

        user_doc = {
            "name": payload.name,
            "email": payload.email,
            "hashed_password": hash_password(payload.password),
            "language_preference": payload.language_preference,
            "phone": payload.phone,
            "is_active": True,
            "is_verified": False,
            "role": "user",
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow(),
            "last_login": datetime.utcnow(),
        }

        result = await users.insert_one(user_doc)
        user_id = str(result.inserted_id)

        token_data = {"sub": user_id, "email": payload.email, "role": "user"}
        return TokenResponse(
            access_token=create_access_token(token_data),
            refresh_token=create_refresh_token(token_data),
            user_id=user_id,
            name=payload.name,
            email=payload.email,
            language_preference=payload.language_preference,
        )

    @staticmethod
    async def login(payload: UserLoginRequest) -> TokenResponse:
        users = get_users_collection()
        user = await users.find_one({"email": payload.email})

        if not user or not verify_password(payload.password, user["hashed_password"]):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid email or password.",
            )

        if not user.get("is_active", True):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Account is deactivated. Contact support.",
            )

        user_id = str(user["_id"])
        await users.update_one(
            {"_id": user["_id"]},
            {"$set": {"last_login": datetime.utcnow()}}
        )

        token_data = {"sub": user_id, "email": user["email"], "role": user.get("role", "user")}
        return TokenResponse(
            access_token=create_access_token(token_data),
            refresh_token=create_refresh_token(token_data),
            user_id=user_id,
            name=user["name"],
            email=user["email"],
            language_preference=user.get("language_preference", "en"),
        )

    @staticmethod
    async def refresh(refresh_token: str) -> TokenResponse:
        payload = decode_token(refresh_token)
        if payload.get("type") != "refresh":
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid refresh token.",
            )

        users = get_users_collection()
        user = await users.find_one({"_id": ObjectId(payload["sub"])})
        if not user:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found.")

        user_id = str(user["_id"])
        token_data = {"sub": user_id, "email": user["email"], "role": user.get("role", "user")}
        return TokenResponse(
            access_token=create_access_token(token_data),
            refresh_token=create_refresh_token(token_data),
            user_id=user_id,
            name=user["name"],
            email=user["email"],
            language_preference=user.get("language_preference", "en"),
        )
