import json
import os
import re

from google import genai
from google.genai import types

from dotenv import load_dotenv

load_dotenv()

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")

_client = None


def _get_client():
    global _client
    if _client is None:
        _client = genai.Client(api_key=GEMINI_API_KEY)
    return _client


EXTRACT_PROMPT = """You are an NLP extractor for a civic complaint system in \
Coimbatore, Tamil Nadu. Complaints arrive in English, Tamil script, romanised \
Tamil ("Thanglish"), or a mix of all three in one message.

Extract fields from the complaint text. Return STRICT JSON with exactly these keys:
- language: one of ["en", "ta", "thanglish", "mixed"]
    en        = entirely English
    ta        = entirely Tamil script (Unicode Tamil letters)
    thanglish = Tamil words spelled in Latin letters (e.g. "thanni varala")
    mixed     = a genuine blend of English and Tamil/Thanglish in one message
- department: one of [Water, Electricity, Roads, Sanitation, Traffic, Garbage, Other]
- category: short category label (e.g. "pipe burst", "streetlight off")
- location: short place name/area if present, else null
- latitude: number if a coordinate is present, else null
- longitude: number if a coordinate is present, else null
- summary: one-sentence English summary, even if the input wasn't English
- urgency: "low" | "medium" | "high" | "critical"
- hazard_flags: array, zero or more of ["child_safety", "open_excavation",
  "live_electrical", "structural_risk", "disease_vector", "contaminated_water",
  "road_blocked", "injury_reported"]. Empty array if none apply.

Complaint text:
"""

# Rule-based fallback keywords
DEPT_KEYWORDS = {
    "water": ["water", "pipe", "leak", "drain", "flood", "waterlogging"],
    "electricity": ["electric", "power", "light", "streetlight", "current", "wire"],
    "roads": ["road", "pothole", "pavement", "street", "bridge", "path"],
    "sanitation": ["sanitation", "sewage", "toilet", "waste", "clean"],
    "traffic": ["traffic", "signal", "vehicle", "congestion", "jammed", "parking"],
    "garbage": ["garbage", "trash", "rubbish", "litter", "dump", "debris"],
}

URGENCY_KEYWORDS = {
    "critical": ["urgent", "critical", "severe", "danger", "burst", "collapse", "fire"],
    "high": ["immediate", "serious", "major", "heavy", "big"],
    "medium": ["fix", "repair", "broken", "issue", "problem"],
}

TAMIL_RANGE = (0x0B80, 0x0BFF)


def _detect_language(text: str) -> str:
    """Script-ratio detector. Deterministic, no model call needed."""
    letters = [c for c in text if c.isalpha()]
    if not letters:
        return "en"
    tamil_count = sum(1 for c in letters if TAMIL_RANGE[0] <= ord(c) <= TAMIL_RANGE[1])
    ratio = tamil_count / len(letters)
    if ratio > 0.6:
        return "ta"
    if ratio > 0.15:
        return "mixed"
    # Latin script only — check for common Thanglish markers
    thanglish_markers = ["illa", "iruku", "varala", "romba", "naala", "vaaram",
                         "pannunga", "solunga", "irukku", "epdi", "enna", "pola"]
    low = text.lower()
    if any(m in low for m in thanglish_markers):
        return "thanglish"
    return "en"


def _rule_based_extract(text: str) -> dict:
    lower = text.lower()
    dept = "Other"
    best = 0
    for name, kws in DEPT_KEYWORDS.items():
        count = sum(1 for k in kws if k in lower)
        if count > best:
            best = count
            dept = name.capitalize()

    urgency = "medium"
    for level, kws in URGENCY_KEYWORDS.items():
        if any(k in lower for k in kws):
            urgency = level
            break

    # look for a coordinate pair
    lat = lon = None
    m = re.search(r"(-?\d+\.\d+)\s*[, ]\s*(-?\d+\.\d+)", text)
    if m:
        lat, lon = float(m.group(1)), float(m.group(2))

    # location heuristics: words after "on/near/at"
    location = None
    locm = re.search(r"\b(?:on|near|at)\s+([A-Z][\w ]{2,40}?)(?:\.|,|$)", text)
    if locm:
        location = locm.group(1).strip()

    # summary: first sentence
    summary = text.strip().split(".")[0] + "."

    return {
        "language": _detect_language(text),
        "department": dept,
        "category": dept.lower(),
        "location": location,
        "latitude": lat,
        "longitude": lon,
        "summary": summary,
        "urgency": urgency,
        "hazard_flags": [],
    }


def extract_fields(text: str) -> dict:
    """Use Gemini to extract structured fields, with a rule-based fallback."""
    if not GEMINI_API_KEY:
        return _rule_based_extract(text)
    try:
        client = _get_client()
        prompt = EXTRACT_PROMPT + text
        response = client.models.generate_content(
            model="gemini-2.0-flash",
            contents=prompt,
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
            ),
        )
        raw = response.text.strip()
        if raw.startswith("```"):
            raw = raw.strip("`")
            if raw.startswith("json"):
                raw = raw[4:]
            raw = raw.strip()
        return json.loads(raw)
    except Exception:
        return _rule_based_extract(text)
