"""
JanNyaya AI — Application Settings (FIXED)
- ALLOWED_ORIGINS / ALLOWED_HOSTS: handles both JSON list and comma-separated string
- All fields have safe defaults
"""

from pydantic_settings import BaseSettings
from pydantic import field_validator
from typing import List, Union
import json


class Settings(BaseSettings):
    # ─── Application ──────────────────────────────────────────────────────────
    APP_NAME:    str   = "JanNyaya AI"
    APP_ENV:     str   = "development"
    APP_VERSION: str   = "1.0.0"
    APP_DEBUG:   bool  = True
    SECRET_KEY:  str   = "change-this-secret-key-in-production"
    API_PREFIX:  str   = "/api/v1"

    # ─── Server ───────────────────────────────────────────────────────────────
    HOST:            str       = "0.0.0.0"
    PORT:            int       = 8000
    ALLOWED_ORIGINS: List[str] = ["http://localhost:3000", "http://localhost:5173"]
    ALLOWED_HOSTS:   List[str] = ["*"]

    # ─── MongoDB ──────────────────────────────────────────────────────────────
    MONGODB_URL:     str = "mongodb://localhost:27017"
    MONGODB_DB_NAME: str = "jannyaya_db"

    # ─── JWT ──────────────────────────────────────────────────────────────────
    JWT_SECRET_KEY:                 str = "change-this-jwt-secret-key"
    JWT_ALGORITHM:                  str = "HS256"
    JWT_ACCESS_TOKEN_EXPIRE_MINUTES: int = 60
    JWT_REFRESH_TOKEN_EXPIRE_DAYS:   int = 7

    # ─── LLM ──────────────────────────────────────────────────────────────────
    LLM_PROVIDER:    str   = "groq"
    LLM_MODEL:       str   = "llama3-8b-8192"
    LLM_TEMPERATURE: float = 0.3
    LLM_MAX_TOKENS:  int   = 2048

    OPENAI_API_KEY:    str = ""
    GROQ_API_KEY:      str = ""
    ANTHROPIC_API_KEY: str = ""

    # ─── Embeddings ───────────────────────────────────────────────────────────
    EMBEDDING_PROVIDER: str = "huggingface"
    EMBEDDING_MODEL:    str = "sentence-transformers/all-MiniLM-L6-v2"

    # ─── Vector DB ────────────────────────────────────────────────────────────
    VECTOR_DB_PROVIDER: str = "chroma"
    CHROMA_PERSIST_DIR: str = "./chroma_db"
    PINECONE_API_KEY:   str = ""
    PINECONE_ENV:       str = ""
    PINECONE_INDEX_NAME:str = "jannyaya-legal"

    # ─── Storage ──────────────────────────────────────────────────────────────
    STORAGE_PROVIDER:    str = "local"
    LOCAL_UPLOAD_DIR:    str = "./uploads"
    LOCAL_PROCESSED_DIR: str = "./processed"
    AWS_ACCESS_KEY_ID:   str = ""
    AWS_SECRET_ACCESS_KEY:str = ""
    AWS_REGION:          str = "ap-south-1"
    AWS_S3_BUCKET:       str = "jannyaya-documents"

    # ─── Misc ─────────────────────────────────────────────────────────────────
    LOG_LEVEL: str = "INFO"
    LOG_FILE:  str = "./logs/jannyaya.log"

    # ─── Validators ───────────────────────────────────────────────────────────

    @field_validator("ALLOWED_ORIGINS", "ALLOWED_HOSTS", mode="before")
    @classmethod
    def parse_list(cls, v: Union[str, List]) -> List[str]:
        """Accept both JSON list string and plain comma-separated string."""
        if isinstance(v, list):
            return v
        if isinstance(v, str):
            v = v.strip()
            if v.startswith("["):
                try:
                    return json.loads(v)
                except json.JSONDecodeError:
                    pass
            return [item.strip() for item in v.split(",") if item.strip()]
        return [str(v)]

    model_config = {
        "env_file":          None,  # Handled below
        "env_file_encoding": "utf-8",
        "case_sensitive":    True,
        "extra":             "ignore",
    }


import os

_CONFIG_DIR = os.path.dirname(os.path.abspath(__file__))
_BACKEND_DIR = os.path.dirname(_CONFIG_DIR)
_ENV_FILE = os.path.join(_BACKEND_DIR, ".env")

if os.path.exists(_ENV_FILE):
    settings = Settings(_env_file=_ENV_FILE)
else:
    settings = Settings()

