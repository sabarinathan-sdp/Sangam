"""Seed sample incidents so the dashboard shows live data.

Usage:
    python seed.py

This posts a set of varied civic complaints through the normal API pipeline
so the dashboard has meaningful data across departments.
"""
import json
import time
import urllib.request

BASE = "http://127.0.0.1:8000"

SAMPLE_COMPLAINTS = [
    # (raw_text, lat, lon)
    ("Water pipe burst near MG Road, urgent water leak flooding the street", 12.9716, 77.5946),
    ("Streetlight not working on Church Street, very dark at night", 12.9732, 77.5968),
    ("Large pothole on Residency Road causing traffic jams", 12.9698, 77.5940),
    ("Garbage not collected in Indiranagar for a week, bad smell", 12.9784, 77.6408),
    ("Sewage overflow near Koramangala 5th block", 12.9352, 77.6245),
    ("Broken traffic signal at MG Road junction, vehicles stuck", 12.9756, 77.6060),
    ("Power cut in HSR Layout for 3 hours", 12.9116, 77.6380),
    ("Water leakage on Cunningham Road, road slippery", 12.9822, 77.6030),
    ("Illegal garbage dumping near the lake", 12.9500, 77.6350),
    ("Manhole cover missing on 100 Feet Road, dangerous", 12.9345, 77.6100),
]


def post_complaint(raw_text, lat, lon, source="web"):
    payload = json.dumps(
        {"raw_text": raw_text, "source": source, "lat": lat, "lon": lon}
    ).encode()
    req = urllib.request.Request(
        f"{BASE}/api/complaints",
        data=payload,
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    try:
        with urllib.request.urlopen(req) as resp:
            return json.loads(resp.read().decode())
    except Exception as e:
        return {"status": "error", "error": str(e)}


def main():
    created = 0
    merged = 0
    for raw, lat, lon in SAMPLE_COMPLAINTS:
        res = post_complaint(raw, lat, lon)
        status = res.get("status", "?")
        if status == "created":
            created += 1
        elif status == "merged":
            merged += 1
        print(f"[{status}] {raw[:50]}... -> {res.get('incident_id', '')}")
        time.sleep(0.1)
    print(f"\nDone. created={created}, merged={merged}")


if __name__ == "__main__":
    main()
