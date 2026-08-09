import os
from datetime import datetime, timezone

from dotenv import load_dotenv
from fastapi import FastAPI, Header, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from db import mongo
from llm import cluster, embed, extract, redact, score, schema

load_dotenv()

OFFICER_TOKEN = os.getenv("OFFICER_TOKEN", "change-me-before-demo")
CORS_ORIGINS = [
    o.strip()
    for o in os.getenv("CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173").split(",")
    if o.strip()
]

app = FastAPI(title="SANGAM API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def _now() -> str:
    return datetime.now(timezone.utc).isoformat()


def _clean(obj):
    """Recursively strip bson ObjectId / non-serializable values."""
    if isinstance(obj, dict):
        out = {}
        for k, v in obj.items():
            if k == "_id":
                continue
            out[k] = _clean(v)
        return out
    if isinstance(obj, list):
        return [_clean(i) for i in obj]
    if hasattr(obj, "__str__") and type(obj).__module__.startswith("bson"):
        return str(obj)
    return obj


def _incident_to_frontend(inc: dict) -> dict:
    """Map a stored incident to the shape the frontend Dashboard expects.

    Shape MUST match src/mocks/incidents.js exactly — that file is the contract.
    """
    centroid = inc.get("centroid") or {}
    lat = centroid.get("lat")
    lon = centroid.get("lon")
    sc = inc.get("score_components") or {}

    tickets = []
    for t in inc.get("tickets", []):
        tlat = t.get("latitude")
        tlon = t.get("longitude")
        tickets.append({
            "id": t.get("id", ""),
            "source_ref": t.get("source_ref", f"CBE/{str(t.get('id', ''))[:8]}"),
            "text": t.get("raw_text", ""),
            "lang": t.get("language", "en"),
            "landmark_text": t.get("location") or "",
            "geo_confidence": t.get("geo_confidence", 0.5),
            "point": [tlon, tlat] if tlon is not None and tlat is not None else None,
        })

    return {
        "id": inc.get("incident_id"),
        "category": (inc.get("department") or "other").lower().strip(),
        "ward_id": inc.get("ward_id") or "W-Unknown",
        "ward_name": inc.get("ward_name") or "Unassigned",
        "centroid": [lon, lat] if lon is not None and lat is not None else None,
        "ticket_count": inc.get("ticket_count", 0),
        "distinct_reporters": inc.get("distinct_reporters", inc.get("ticket_count", 0)),
        "hazard_flags": inc.get("hazard_flags", []),
        "is_linear": inc.get("is_linear", False),
        "span_m": inc.get("span_m", 0),
        "cluster_confidence": inc.get("cluster_confidence", 0.0),
        "score_total": inc.get("score_total", 0),
        "weights_version": inc.get("weights_version", "2026-08-09"),
        "score_components": {
            "reach": sc.get("frequency", 0),
            "hazard": sc.get("urgency", 0),
            "reopens": sc.get("reopens", 0),
            "vulnerability": sc.get("vulnerability", 0),
            "age": sc.get("age", 0),
        },
        "first_seen": inc.get("created_at"),
        "last_seen": inc.get("updated_at") or inc.get("created_at"),
        "tickets": tickets,
    }


@app.get("/api/health")
def health():
    return {"status": "ok", "mongo": mongo.ping()}


@app.post("/api/complaints")
def create_complaint(payload: schema.ComplaintCreate):
    raw = redact.redact_pii(payload.raw_text)
    extracted = extract.extract_fields(raw)

    # embedding
    emb = embed.embed_text(raw)

    dept = extracted.get("department", "Other")
    lat = extracted.get("latitude") or payload.lat
    lon = extracted.get("longitude") or payload.lon
    ts = _now()

    complaint_doc = {
        "raw_text": raw,
        "source": payload.source,
        "status": "pending",
        "created_at": ts,
        "department": dept,
        "category": extracted.get("category"),
        "location": extracted.get("location"),
        "latitude": lat,
        "longitude": lon,
        "embedding": emb,
        "summary": extracted.get("summary", ""),
        "urgency": extracted.get("urgency", "medium"),
        "language": extracted.get("language", "en"),        # FIX 3c
        "hazard_flags": extracted.get("hazard_flags", []),   # FIX 3c
    }

    # duplicate detection against existing incidents
    # FIX 5: exclude closed incidents so a fresh report about a resolved issue
    # opens a new incident instead of silently merging into a closed one.
    recent = list(mongo.incidents_collection().find({"status": {"$ne": "closed"}}).limit(200))
    if cluster.is_duplicate(
        dept, lat, lon, emb, datetime.fromisoformat(ts.replace("Z", "+00:00")), recent
    ):
        target = None
        for inc in recent:
            if inc.get("department", "").lower().strip() == dept.lower().strip():
                target = inc
                break
        if target:
            ticket_doc = {k: v for k, v in complaint_doc.items() if k != "embedding"}
            new_count = target.get("ticket_count", 0) + 1
            target["ticket_count"] = new_count
            target["tickets"].append(ticket_doc)
            target["distinct_reporters"] = target.get("distinct_reporters", 1) + 1

            # FIX 4: recompute score with the new ticket count (was frozen at creation)
            new_urgency = target.get("priority", "medium")
            sc = score.score_incident(dept, new_urgency, new_count)

            mongo.incidents_collection().update_one(
                {"incident_id": target["incident_id"]},
                {"$set": {
                    "ticket_count": new_count,
                    "tickets": target["tickets"],
                    "distinct_reporters": target["distinct_reporters"],
                    "score_total": sc["score_total"],
                    "score_components": sc["score_components"],
                    "updated_at": _now(),
                }},
            )
            return {
                "status": "merged",
                "incident_id": target["incident_id"],
                "duplicate": True,
                "message": (
                    f"This issue has already been reported by {new_count - 1} other "
                    f"citizen(s). Your report has been added as supporting evidence. "
                    f"Incident {target['incident_id']} is currently priority "
                    f"{sc['score_total']:.0f}."
                ),
            }

    res = mongo.complaints_collection().insert_one(complaint_doc)
    complaint_doc["id"] = str(res.inserted_id)

    # build new incident with an incrementing id
    counter = mongo.get_db()["counters"].find_one_and_update(
        {"_id": "incident"},
        {"$inc": {"seq": 1}},
        upsert=True,
        return_document=True,
    )
    seq = counter["seq"]
    incident_id = f"INC-{seq:05d}"

    urgency = extracted.get("urgency", "medium")
    sc = score.score_incident(dept, urgency, 1)
    priority = urgency if urgency in ["critical", "high", "critical", "medium", "low"] else "medium"

    # FIX 6: carry hazard_flags, ward, distinct_reporters, systemic fields
    incident_doc = {
        "incident_id": incident_id,
        "department": dept,
        "category": extracted.get("category"),
        "summary": extracted.get("summary", ""),
        "location": extracted.get("location"),
        "centroid": {"lat": lat, "lon": lon},
        "ticket_count": 1,
        "distinct_reporters": 1,
        "hazard_flags": extracted.get("hazard_flags", []),
        "ward_id": payload.ward_id,
        "ward_name": payload.ward_name,
        "is_linear": False,
        "span_m": 0,
        "cluster_confidence": 1.0,
        "created_at": ts,
        "updated_at": ts,
        "status": "open",
        "priority": priority,
        "weeks_open": 1,
        "score_total": sc["score_total"],
        "score_components": sc["score_components"],
        "embedding": emb,
        "tickets": [{k: v for k, v in complaint_doc.items() if k != "embedding"}],
    }
    mongo.incidents_collection().insert_one(incident_doc)

    return {
        "status": "created",
        "complaint_id": str(res.inserted_id),
        "incident_id": incident_id,
        "incident": _incident_to_frontend(incident_doc),
    }


@app.get("/api/incidents")
def list_incidents():
    docs = list(mongo.incidents_collection().find({}))
    return {"incidents": [_incident_to_frontend(d) for d in docs]}


@app.get("/api/incidents/{incident_id}")
def get_incident(incident_id: str):
    doc = mongo.incidents_collection().find_one({"incident_id": incident_id})
    if not doc:
        raise HTTPException(status_code=404, detail="Incident not found")
    return _incident_to_frontend(doc)


@app.put("/api/incidents/{incident_id}")
def update_incident(incident_id: str, payload: schema.IncidentUpdate):
    doc = mongo.incidents_collection().find_one({"incident_id": incident_id})
    if not doc:
        raise HTTPException(status_code=404, detail="Incident not found")
    updates = {}
    if payload.status:
        updates["status"] = payload.status
    if payload.priority:
        updates["priority"] = payload.priority
    if payload.notes:
        updates["notes"] = payload.notes
    updates["updated_at"] = _now()
    mongo.incidents_collection().update_one(
        {"incident_id": incident_id}, {"$set": updates}
    )
    return {"status": "updated", "incident_id": incident_id}


@app.delete("/api/incidents/{incident_id}")
def delete_incident(incident_id: str, authorization: str = Header(None)):
    expected = f"Bearer {OFFICER_TOKEN}"
    if authorization != expected:
        raise HTTPException(status_code=401, detail="Unauthorized")
    res = mongo.incidents_collection().delete_one({"incident_id": incident_id})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Incident not found")
    return {"status": "deleted", "incident_id": incident_id}


@app.get("/api/complaints")
def list_complaints():
    docs = list(mongo.complaints_collection().find({}))
    return {"complaints": [_clean(d) for d in docs]}
