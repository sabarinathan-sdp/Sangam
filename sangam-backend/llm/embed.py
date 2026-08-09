import hashlib
import os

from google import genai

from dotenv import load_dotenv

load_dotenv()

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")

_client = None


def _get_client():
    global _client
    if _client is None:
        _client = genai.Client(api_key=GEMINI_API_KEY)
    return _client


def _fallback_embed(text: str) -> list:
    """Deterministic bag-of-words style hashing embedding (fixed 64 dims)."""
    import re

    dims = 64
    vec = [0.0] * dims
    words = re.findall(r"[a-z0-9]+", text.lower())
    for w in words:
        h = int(hashlib.md5(w.encode()).hexdigest(), 16)
        vec[h % dims] += 1.0
    norm = (sum(v * v for v in vec) ** 0.5) or 1.0
    return [v / norm for v in vec]


def embed_text(text: str) -> list:
    """Return an embedding vector, falling back to a deterministic local hash."""
    if not GEMINI_API_KEY:
        return _fallback_embed(text)
    try:
        client = _get_client()
        result = client.models.embed_content(
            model="gemini-embedding-001",
            contents=[text],
        )
        return result.embeddings[0].values
    except Exception:
        return _fallback_embed(text)
