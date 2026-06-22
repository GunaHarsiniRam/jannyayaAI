"""
JanNyaya AI — MongoDB Async Connection Manager
Uses Motor (async MongoDB driver) with connection pooling.
"""

import motor.motor_asyncio
from pymongo.errors import ConnectionFailure
from config.settings import settings
import logging

logger = logging.getLogger(__name__)

# Global client and database references
client: motor.motor_asyncio.AsyncIOMotorClient | None = None
database: motor.motor_asyncio.AsyncIOMotorDatabase | None = None


async def connect_db() -> None:
    """Initialize MongoDB connection on application startup."""
    global client, database
    try:
        client = motor.motor_asyncio.AsyncIOMotorClient(
            settings.MONGODB_URL,
            maxPoolSize=50,
            minPoolSize=5,
            serverSelectionTimeoutMS=5000,
        )
        database = client[settings.MONGODB_DB_NAME]

        # Verify connection is live
        await client.admin.command("ping")
        logger.info(f"✅ MongoDB connected — database: {settings.MONGODB_DB_NAME}")

    except ConnectionFailure as e:
        logger.error(f"❌ MongoDB connection failed: {e}")
        raise


async def disconnect_db() -> None:
    """Close MongoDB connection on application shutdown."""
    global client
    if client:
        client.close()
        logger.info("🛑 MongoDB connection closed")


def get_database() -> motor.motor_asyncio.AsyncIOMotorDatabase:
    """Dependency injection: returns the active database instance."""
    if database is None:
        raise RuntimeError("Database not connected. Call connect_db() first.")
    return database


# ─── Collection Accessors ─────────────────────────────────────────────────────
# Centralised collection references for use across the codebase

def get_users_collection():
    return get_database()["users"]

def get_cases_collection():
    return get_database()["cases"]

def get_documents_collection():
    return get_database()["documents"]

def get_conversations_collection():
    return get_database()["conversations"]

def get_legal_queries_collection():
    return get_database()["legal_queries"]

def get_interviews_collection():
    return get_database()["legal_interviews"]

def get_case_memory_collection():
    return get_database()["case_memory"]

def get_evidence_collection():
    return get_database()["evidence_files"]

def get_voice_sessions_collection():
    return get_database()["voice_sessions"]

def get_emergency_requests_collection():
    return get_database()["emergency_requests"]

