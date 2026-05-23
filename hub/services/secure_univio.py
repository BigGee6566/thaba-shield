"""Secure Univio (L1): SHA-256 integrity + heuristic risk scoring.

HONESTY: This verifies file integrity and provenance signals (magic bytes,
extension consistency, metadata heuristics). It does NOT detect visual forgery
via AI/OCR — that is future work.
"""
import hashlib
import os
import re
import uuid
from datetime import datetime, timezone


# Minimum firmware version — devices below this are flagged
_EXEC_MAGIC = {
    b"\x4d\x5a",            # Windows PE (MZ)
    b"\x7f\x45\x4c\x46",   # Linux ELF
    b"\xfe\xed\xfa\xce",   # macOS Mach-O 32-bit
    b"\xfe\xed\xfa\xcf",   # macOS Mach-O 64-bit
    b"\xce\xfa\xed\xfe",
    b"\xcf\xfa\xed\xfe",
}
_SCRIPT_EXTENSIONS = {".js", ".ps1", ".sh", ".bat", ".cmd", ".vbs", ".py"}
_MACRO_EXTENSIONS = {".docm", ".xlsm", ".pptm", ".dotm", ".xlam"}
_DOUBLE_EXT_RE = re.compile(r"\.[a-z]{2,4}\.[a-z]{2,4}$", re.IGNORECASE)


def compute_sha256(file_bytes: bytes) -> str:
    return hashlib.sha256(file_bytes).hexdigest()


def sanitise_filename(name: str) -> str:
    """Strip directory traversal and null bytes from the filename."""
    name = os.path.basename(name).replace("\x00", "")
    return name or "upload"


def run_heuristic(
    filename: str, declared_mime: str, file_bytes: bytes
) -> tuple[float, list[str]]:
    """Return (risk_score 0.0–1.0, list_of_flag_strings)."""
    flags: list[str] = []
    ext = os.path.splitext(filename.lower())[1]

    # Flag 1: executable magic bytes
    for magic in _EXEC_MAGIC:
        if file_bytes[:len(magic)] == magic:
            flags.append("executable_magic")
            break

    # Flag 2: macro-enabled Office format
    if ext in _MACRO_EXTENSIONS:
        flags.append("macro_enabled_format")

    # Flag 3: double extension (e.g. invoice.pdf.exe)
    if _DOUBLE_EXT_RE.search(filename):
        flags.append("double_extension")

    # Flag 4: script extension
    if ext in _SCRIPT_EXTENSIONS:
        flags.append("script_extension")

    # Flag 5: MIME mismatch (basic heuristic — filetype library would be more robust)
    try:
        import filetype as ft
        kind = ft.guess(file_bytes)
        if kind and declared_mime and kind.mime != declared_mime:
            if not (declared_mime.startswith("text/") and kind.mime is None):
                flags.append("mime_mismatch")
    except Exception:
        pass

    # Flag 6: suspiciously large (warn at 8MB, hard cap at 10MB)
    if len(file_bytes) > 8 * 1024 * 1024:
        flags.append("oversized")

    max_flags = 6
    score = min(len(flags) / max_flags, 1.0)
    return round(score, 4), flags


def score_to_label(score: float) -> str:
    if score < 0.2:
        return "verified"
    if score < 0.6:
        return "suspicious"
    return "rejected"


def label_to_severity(label: str) -> str:
    return {"verified": "info", "suspicious": "warning", "rejected": "critical"}[label]
