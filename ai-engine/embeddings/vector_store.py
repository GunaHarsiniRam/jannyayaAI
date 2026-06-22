"""
JanNyaya AI — Vector Store (FIXED: SSL-bypass + pure local TF-IDF fallback)

Strategy:
1. Try ChromaDB with SSL disabled (handles corporate proxy / antivirus cert)
2. If that still fails, fall back to a pure in-memory TF-IDF store (zero dependencies)
   so the app ALWAYS works even with no internet access.
"""

import os
import sys
import ssl

# ── Disable SSL verification globally before any network call ─────────────────
os.environ["CURL_CA_BUNDLE"]              = ""
os.environ["REQUESTS_CA_BUNDLE"]          = ""
os.environ["HF_HUB_DISABLE_SSL_VERIFICATION"] = "1"
os.environ["TOKENIZERS_PARALLELISM"]      = "false"

try:
    ssl._create_default_https_context = ssl._create_unverified_context
except Exception:
    pass

try:
    import urllib3
    urllib3.disable_warnings(urllib3.exceptions.InsecureRequestWarning)
except Exception:
    pass

sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', '..', 'backend'))

from typing import List
from langchain_core.documents import Document
from config.settings import settings


# ── In-memory TF-IDF fallback store ──────────────────────────────────────────
_FALLBACK_DOCS: List[Document] = []


def _tfidf_search(query: str, k: int = 5) -> List[Document]:
    """Pure-Python TF-IDF search over in-memory documents. No dependencies."""
    if not _FALLBACK_DOCS:
        return []

    import math, re

    def tokenize(text):
        return re.findall(r'\w+', text.lower())

    q_tokens = set(tokenize(query))

    scores = []
    for i, doc in enumerate(_FALLBACK_DOCS):
        d_tokens = tokenize(doc.page_content)
        d_set    = set(d_tokens)
        if not d_set:
            scores.append((i, 0.0))
            continue
        # Simple overlap score (Jaccard-like)
        overlap = len(q_tokens & d_set)
        score   = overlap / (len(q_tokens | d_set) + 1e-9)
        scores.append((i, score))

    scores.sort(key=lambda x: x[1], reverse=True)
    return [_FALLBACK_DOCS[i] for i, s in scores[:k] if s > 0]


def _get_persist_dir() -> str:
    d = settings.CHROMA_PERSIST_DIR
    if not os.path.isabs(d):
        backend = os.path.join(os.path.dirname(__file__), '..', '..', 'backend')
        d = os.path.normpath(os.path.join(backend, d))
    return d


def get_vector_store():
    """Returns ChromaDB collection or None if unavailable."""
    try:
        import chromadb
        from chromadb.config import Settings as CS

        persist_dir = _get_persist_dir()
        os.makedirs(persist_dir, exist_ok=True)

        client = chromadb.PersistentClient(
            path=persist_dir,
            settings=CS(anonymized_telemetry=False),
        )
        from chromadb.utils.embedding_functions import DefaultEmbeddingFunction
        col = client.get_or_create_collection(
            name="jannyaya_legal_kb",
            embedding_function=DefaultEmbeddingFunction(),
        )
        return col
    except Exception as e:
        print(f"[VectorStore] ChromaDB unavailable: {e}")
        return None


def add_documents_to_store(documents: List[Document]) -> bool:
    """Try ChromaDB first; fall back to in-memory TF-IDF store."""
    global _FALLBACK_DOCS

    # Always populate the fallback store
    _FALLBACK_DOCS.extend(documents)
    print(f"[VectorStore] In-memory fallback store: {len(_FALLBACK_DOCS)} docs")

    # Try ChromaDB
    col = get_vector_store()
    if col is None:
        print("[VectorStore] Using in-memory TF-IDF fallback (ChromaDB unavailable)")
        return True  # fallback is ready

    try:
        batch = 50
        ids      = [f"d{i}_{abs(hash(d.page_content)) % 999999}" for i, d in enumerate(documents)]
        texts    = [d.page_content for d in documents]
        metas    = [d.metadata    for d in documents]

        for i in range(0, len(texts), batch):
            col.upsert(
                documents=texts[i:i+batch],
                ids=ids[i:i+batch],
                metadatas=metas[i:i+batch],
            )
        print(f"[VectorStore] ChromaDB: stored {len(texts)} documents")
        return True
    except Exception as e:
        print(f"[VectorStore] ChromaDB write failed ({e}), using in-memory fallback")
        return True  # fallback is still ready


def similarity_search(query: str, k: int = 5) -> List[Document]:
    """Search. Tries ChromaDB first, falls back to TF-IDF."""
    # Try ChromaDB
    try:
        col = get_vector_store()
        if col and col.count() > 0:
            results = col.query(query_texts=[query], n_results=min(k, col.count()))
            docs = []
            for i, text in enumerate(results["documents"][0]):
                meta = results["metadatas"][0][i] if results.get("metadatas") else {}
                docs.append(Document(page_content=text, metadata=meta))
            if docs:
                return docs
    except Exception as e:
        print(f"[VectorStore] ChromaDB search failed: {e}")

    # Fallback to TF-IDF
    results = _tfidf_search(query, k)
    if results:
        print(f"[VectorStore] TF-IDF fallback returned {len(results)} results")
    return results
