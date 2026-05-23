"""API Anomaly Detection (L2): feature extraction + Isolation Forest predict.

HONESTY: Isolation Forest flags statistical anomalies; it does not classify
specific attack types (SQL injection, DDoS, etc.). Attack labels in the demo
come from the traffic generator's own pattern metadata, not from model output.
"""
import numpy as np
from datetime import datetime, timezone

from ml.isolation_forest import predict, train, is_trained


def extract_features(log: dict) -> np.ndarray:
    """
    8-dimensional feature vector from a request log dict.
    Keys expected:
        hour_of_day, day_of_week, requests_per_min,
        endpoint_entropy, payload_size_bytes, status_code,
        time_since_last_ms, unique_endpoints_5min
    """
    now = datetime.now(timezone.utc)
    return np.array([
        float(log.get("hour_of_day", now.hour)),
        float(log.get("day_of_week", now.weekday())),
        float(log.get("requests_per_min", 0)),
        float(log.get("endpoint_entropy", 0)),
        float(log.get("payload_size_bytes", 0)),
        float(log.get("status_code", 200)),
        float(log.get("time_since_last_ms", 0)),
        float(log.get("unique_endpoints_5min", 1)),
    ], dtype=np.float32)


def score_event(log: dict) -> tuple[str, float, str]:
    """Returns (status, score, severity)."""
    features = extract_features(log)
    status, score = predict(features)
    severity = {"normal": "info", "warning": "warning", "threat": "critical"}[status]
    return status, score, severity


async def train_model_background() -> None:
    """Fetch recent events from DB and retrain the model."""
    from database import AsyncSessionLocal
    from models.event import Event
    from sqlalchemy import select

    async with AsyncSessionLocal() as db:
        result = await db.execute(
            select(Event)
            .where(Event.module == "api_anomaly")
            .order_by(Event.timestamp.desc())
            .limit(10_000)
        )
        events = result.scalars().all()

    if len(events) < 50:
        print("[IF] Not enough events to train (need ≥50). Skipping.")
        return

    rows = []
    for e in events:
        d = e.details or {}
        rows.append([
            float(e.timestamp.hour),
            float(e.timestamp.weekday()),
            float(d.get("requests_per_min", 0)),
            float(d.get("endpoint_entropy", 0)),
            float(d.get("payload_size_bytes", 0)),
            float(d.get("status_code", 200)),
            float(d.get("time_since_last_ms", 0)),
            float(d.get("unique_endpoints_5min", 1)),
        ])

    matrix = np.array(rows, dtype=np.float32)
    train(matrix)
    print(f"[IF] Background training complete. Trained on {len(rows)} events.")
