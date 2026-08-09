import hashlib
import os

from dotenv import load_dotenv

load_dotenv()

PII_SALT = os.getenv("PII_SALT", "change-this-to-any-random-string")


def redact_pii(text: str) -> str:
    """Redact basic PII (10-digit phone numbers, emails) from text."""
    import re

    # anonymize phone-like numbers (10+ digits)
    pat = re.compile(r"\b\d{10,}\b")
    text = pat.sub("[PHONE]", text)
    # anonymize emails
    email = re.compile(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}")
    text = email.sub("[EMAIL]", text)
    return text


def hash_identifier(value: str) -> str:
    """Deterministic salted hash for reporter identifiers."""
    return hashlib.sha256((PII_SALT + value).encode("utf-8")).hexdigest()
