"""SafeCharge (L3): device telemetry risk scoring.

HONESTY: Skimming / tamper / malware detection in this MVP is driven by
emulator-authored telemetry fields, not real hardware sensors. Label
clearly; never imply live physical detection without validated hardware.
"""
from schemas.device import DeviceTelemetry

_MINIMUM_FIRMWARE = "1.0.0"


def _firmware_outdated(version: str | None) -> bool:
    if not version:
        return True
    try:
        v = tuple(int(x) for x in version.split("."))
        min_v = tuple(int(x) for x in _MINIMUM_FIRMWARE.split("."))
        return v < min_v
    except ValueError:
        return True


def evaluate_telemetry(t: DeviceTelemetry) -> tuple[str, str, list[str]]:
    """
    Returns (risk_status, severity, flags).
    risk_status: 'safe' | 'vulnerable' | 'unsafe'
    severity:    'info' | 'warning'   | 'critical'
    flags:       list of human-readable flag strings
    """
    flags: list[str] = []

    if t.tamper_flag:
        flags.append("tamper_detected")

    if t.data_line_active:
        flags.append("data_line_active")

    if _firmware_outdated(t.firmware_version):
        flags.append("firmware_outdated")

    if t.transaction_rate > 50:
        flags.append("high_velocity")

    if t.voltage is not None and (t.voltage < 4.5 or t.voltage > 5.5):
        flags.append("voltage_anomaly")

    n = len(flags)
    if n == 0:
        return "safe", "info", flags
    if n <= 2:
        return "vulnerable", "warning", flags
    return "unsafe", "critical", flags
