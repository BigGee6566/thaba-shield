"""Isolation Forest trainer and predictor for API Anomaly Detection (L2).

HONESTY: This flags statistical outliers — it is NOT a signature IDS and
will produce false positives/negatives. The traffic generator seeds the
training baseline; real-world deployment requires a real traffic baseline.
"""
import os
import pickle
from datetime import datetime, timezone

import joblib
import numpy as np

_MODEL_PATH = os.path.join(os.path.dirname(__file__), "model_store", "api_anomaly_v1.joblib")
_model = None  # module-level singleton


def _load_model():
    global _model
    if _model is None and os.path.exists(_MODEL_PATH):
        _model = joblib.load(_MODEL_PATH)
    return _model


def train(feature_matrix: np.ndarray, contamination: float = 0.05) -> None:
    """Train and persist the Isolation Forest from a feature matrix."""
    from sklearn.ensemble import IsolationForest

    os.makedirs(os.path.dirname(_MODEL_PATH), exist_ok=True)
    clf = IsolationForest(n_estimators=100, contamination=contamination, random_state=42)
    clf.fit(feature_matrix)
    joblib.dump(clf, _MODEL_PATH)

    global _model
    _model = clf
    print(f"[IF] Model trained on {len(feature_matrix)} samples, saved to {_MODEL_PATH}")


def predict(features: np.ndarray) -> tuple[str, float]:
    """
    Returns (status, anomaly_score).
    status: 'normal' | 'warning' | 'threat'
    score: negative = more anomalous (raw decision_function output)
    """
    clf = _load_model()
    if clf is None:
        # No model yet — default to normal until trained
        return "normal", 0.0

    score = float(clf.decision_function(features.reshape(1, -1))[0])
    if score > -0.1:
        return "normal", score
    if score > -0.3:
        return "warning", score
    return "threat", score


def is_trained() -> bool:
    return os.path.exists(_MODEL_PATH)
