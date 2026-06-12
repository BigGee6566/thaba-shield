"""Traffic generator — sends canonical ThabaShield events to the hub.

Behaviour:
  - On startup: obtains a JWT via the service account credentials.
  - In the loop: posts mixed events across all 3 modules, with ~5% anomalous payloads.
  - Labels ALL generated events in their `details.source` field as "traffic_generator".

HONESTY: This is synthetic traffic seeded to populate dashboards and train the
Isolation Forest. It is not real traffic.
"""
import os
import random
import time

import httpx

HUB_URL = os.getenv("HUB_URL", "http://hub:8000")
SERVICE_EMAIL = os.getenv("SERVICE_ACCOUNT_EMAIL", "service@thabashield.local")
SERVICE_PASSWORD = os.getenv("SERVICE_ACCOUNT_PASSWORD")
if not SERVICE_PASSWORD:
    raise SystemExit(
        "[traffic] SERVICE_ACCOUNT_PASSWORD must be set in the environment — "
        "see .env.example for the required variables."
    )
RATE = int(os.getenv("TRAFFIC_RATE", "5"))  # events per second

_NORMAL_PATTERNS = [
    {
        "module": "api_anomaly",
        "status": "normal", "severity": "info",
        "title": "Normal API request",
        "details": {
            "hour_of_day": 10, "day_of_week": 1,
            "requests_per_min": 20, "endpoint_entropy": 1.2,
            "payload_size_bytes": 512, "status_code": 200,
            "time_since_last_ms": 150, "unique_endpoints_5min": 3,
            "source": "traffic_generator",
        },
    },
    {
        "module": "safecharge",
        "status": "safe", "severity": "info",
        "title": "[SIMULATED DEVICE] Station heartbeat — safe",
        "source_ref": "emulator-001",
        "location": {"label": "SafeCharge Plaza", "lat": -26.2041, "lng": 28.0473},
        "details": {"simulated": True, "source": "traffic_generator"},
    },
    {
        "module": "secure_univio",
        "status": "verified", "severity": "info",
        "title": "Document verified: report.pdf",
        "details": {"filename": "report.pdf", "flags": [], "risk_score": 0.0, "source": "traffic_generator"},
    },
]

_ANOMALY_PATTERNS = [
    {
        "module": "api_anomaly",
        "status": "threat", "severity": "critical",
        "title": "Brute-Force Attack Pattern Detected",
        "details": {
            "hour_of_day": 3, "day_of_week": 6,
            "requests_per_min": 980, "endpoint_entropy": 0.1,
            "payload_size_bytes": 128, "status_code": 401,
            "time_since_last_ms": 5, "unique_endpoints_5min": 1,
            "pattern": "brute_force", "source": "traffic_generator",
        },
    },
    {
        "module": "api_anomaly",
        "status": "warning", "severity": "warning",
        "title": "Data Scraping Pattern Detected",
        "details": {
            "hour_of_day": 2, "day_of_week": 0,
            "requests_per_min": 300, "endpoint_entropy": 3.5,
            "payload_size_bytes": 64, "status_code": 200,
            "time_since_last_ms": 200, "unique_endpoints_5min": 87,
            "pattern": "scraping", "source": "traffic_generator",
        },
    },
    {
        "module": "safecharge",
        "status": "unsafe", "severity": "critical",
        "title": "[SIMULATED DEVICE] Skimming Device Detected",
        "source_ref": "emulator-003",
        "location": {"label": "Eastgate Station", "lat": -26.1846, "lng": 28.0994},
        "details": {"simulated": True, "tamper_flag": True, "source": "traffic_generator"},
    },
    {
        "module": "secure_univio",
        "status": "rejected", "severity": "critical",
        "title": "Document Rejected: suspicious upload",
        "details": {
            "filename": "invoice.pdf.exe",
            "flags": ["executable_magic", "double_extension"],
            "risk_score": 0.8,
            "source": "traffic_generator",
        },
    },
]


def _get_token() -> str:
    for attempt in range(12):
        try:
            r = httpx.post(
                f"{HUB_URL}/api/auth/login",
                json={"email": SERVICE_EMAIL, "password": SERVICE_PASSWORD},
                timeout=10,
            )
            r.raise_for_status()
            token = r.json()["access_token"]
            print(f"[traffic] Authenticated as {SERVICE_EMAIL}")
            return token
        except Exception as exc:
            print(f"[traffic] Auth attempt {attempt+1}/12 failed: {exc}. Retrying in 8s…")
            time.sleep(8)
    raise SystemExit("[traffic] Cannot authenticate after 12 attempts.")


def _send_event(token: str, payload: dict) -> bool:
    try:
        r = httpx.post(
            f"{HUB_URL}/api/events/ingest",
            json=payload,
            headers={"Authorization": f"Bearer {token}"},
            timeout=5,
        )
        return r.status_code == 201
    except Exception as exc:
        print(f"[traffic] Ingest error: {exc}")
        return False


def main():
    print(f"[traffic] Starting — target {RATE} events/s → {HUB_URL}")
    token = _get_token()
    sent = 0

    while True:
        # Refresh token every 600 events (~10 min at 1/s, well within 15-min access TTL)
        if sent > 0 and sent % 600 == 0:
            token = _get_token()

        pool = _ANOMALY_PATTERNS if random.random() < 0.05 else _NORMAL_PATTERNS
        payload = dict(random.choice(pool))
        if _send_event(token, payload):
            sent += 1

        time.sleep(1 / max(RATE, 1))


if __name__ == "__main__":
    main()
