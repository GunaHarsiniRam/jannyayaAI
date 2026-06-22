"""
JanNyaya AI — Development Seed Data
Run this to populate the database with sample data for development/demo.

Usage:
    cd backend
    python ../database/seeds/seed_data.py
"""

import asyncio
import sys
import os

sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', '..', 'backend'))

from motor import motor_asyncio
from config.settings import settings
from utils.auth_utils import hash_password
from datetime import datetime


async def seed():
    client = motor_asyncio.AsyncIOMotorClient(settings.MONGODB_URL)
    db = client[settings.MONGODB_DB_NAME]

    # ── Demo user ─────────────────────────────────────────────────────────────
    existing = await db.users.find_one({"email": "demo@jannyaya.ai"})
    if not existing:
        await db.users.insert_one({
            "name": "Demo User",
            "email": "demo@jannyaya.ai",
            "hashed_password": hash_password("demo1234"),
            "language_preference": "en",
            "is_active": True,
            "is_verified": True,
            "role": "user",
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow(),
        })
        print("✅ Demo user created: demo@jannyaya.ai / demo1234")
    else:
        print("ℹ️  Demo user already exists")

    # ── Sample case ──────────────────────────────────────────────────────────
    user = await db.users.find_one({"email": "demo@jannyaya.ai"})
    user_id = str(user["_id"])

    existing_case = await db.cases.find_one({"user_id": user_id})
    if not existing_case:
        await db.cases.insert_one({
            "user_id": user_id,
            "title": "Property Rental Dispute - Illegal Tenant Activity",
            "description": "Tenant used rented property for illegal activities without owner's knowledge.",
            "category": "property",
            "status": "open",
            "priority": "high",
            "location": "Bangalore, Karnataka",
            "timeline": [
                {"date": "January 2024", "event": "Rental agreement signed", "description": "11-month lease agreement executed"},
                {"date": "February 2024", "event": "Tenant moved in", "description": "Keys handed over after verification"},
                {"date": "June 2024", "event": "Police contact", "description": "Police contacted property owner regarding illegal activities"},
            ],
            "documents": [],
            "tags": ["property", "tenant", "police", "urgent"],
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow(),
        })
        print("✅ Sample case created")

    client.close()
    print("\n✅ Seeding complete!")
    print("   Login: demo@jannyaya.ai / demo1234")


if __name__ == "__main__":
    asyncio.run(seed())
