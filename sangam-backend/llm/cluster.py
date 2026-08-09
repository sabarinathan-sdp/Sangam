import math
import os
from datetime import datetime, timedelta
from typing import Optional

import numpy as np

from dotenv import load_dotenv

load_dotenv()

RADIUS_M = float(os.getenv("RADIUS_M", "150"))
SIM_THRESHOLD = float(os.getenv("SIM_THRESHOLD", "0.82"))
WINDOW_HOURS = int(os.getenv("WINDOW_HOURS", "72"))


def haversine(lat1, lon1, lat2, lon2) -> float:
    """Great-circle distance in meters."""
    R = 6371000.0
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dphi = math.radians(lat2 - lat1)
    dlmb = math.radians(lon2 - lon1)
    a = math.sin(dphi / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dlmb / 2) ** 2
    return R * 2 * math.asin(math.sqrt(a))


def cosine_similarity(a: list, b: list) -> float:
    a = np.asarray(a, dtype=float)
    b = np.asarray(b, dtype=float)
    if a.size == 0 or b.size == 0:
        return 0.0
    denom = (np.linalg.norm(a) * np.linalg.norm(b))
    if denom == 0:
        return 0.0
    return float(np.dot(a, b) / denom)


def is_duplicate(
    dept: str,
    lat: Optional[float],
    lon: Optional[float],
    embedding: list,
    ts: datetime,
    recent_incidents: list,
) -> bool:
    """Return True if this complaint matches an existing incident within the window."""
    for inc in recent_incidents:
        if inc.get("department", "").lower().strip() != dept.lower().strip():
            continue
        # time window
        inc_ts = inc.get("created_at")
        if inc_ts:
            dt = _parse_iso(inc_ts)
            if dt and abs((dt - ts).total_seconds()) > WINDOW_HOURS * 3600:
                continue
        # distance check
        if lat is not None and lon is not None:
            ilat = inc.get("centroid", {}).get("lat")
            ilon = inc.get("centroid", {}).get("lon")
            if ilat is not None and ilon is not None:
                if haversine(lat, lon, ilat, ilon) > RADIUS_M:
                    continue
        # embedding similarity
        inc_emb = inc.get("embedding")
        if inc_emb and embedding:
            if cosine_similarity(embedding, inc_emb) > SIM_THRESHOLD:
                return True
    return False


def merge_complaint(incident: dict, complaint: dict) -> dict:
    """Merge a new complaint into an existing incident (increment ticket count)."""
    incident["ticket_count"] = incident.get("ticket_count", 0) + 1
    incident["tickets"].append(complaint)
    return incident


def _parse_iso(s: str) -> Optional[datetime]:
    try:
        return datetime.fromisoformat(s.replace("Z", "+00:00"))
    except Exception:
        return None
