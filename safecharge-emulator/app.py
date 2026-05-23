"""SafeCharge device emulator — publishes realistic telemetry to the ThabaShield hub.

HONESTY: This is a SOFTWARE EMULATOR. No physical ESP32, USB ports, LEDs, or
buzzers are connected. All telemetry is synthetically generated. Real firmware
validation on actual silicon is future work.
"""
import asyncio
import os
import random
import uuid

import httpx
from fastapi import FastAPI

HUB_URL = os.getenv("HUB_URL", "http://hub:8000")
SERVICE_EMAIL = os.getenv("SERVICE_ACCOUNT_EMAIL", "service@thabashield.local")
SERVICE_PASSWORD = os.getenv("SERVICE_ACCOUNT_PASSWORD", "change-me-service")

app = FastAPI(title="SafeCharge Emulator [SIMULATED]")

# Known simulated devices
_DEVICES: dict[str, dict] = {}
_token: str | None = None


async def _get_token() -> str:
    global _token
    for _ in range(10):
        try:
            async with httpx.AsyncClient() as client:
                r = await client.post(
                    f"{HUB_URL}/api/auth/login",
                    json={"email": SERVICE_EMAIL, "password": SERVICE_PASSWORD},
                    timeout=10,
                )
                r.raise_for_status()
                _token = r.json()["access_token"]
                return _token
        except Exception as exc:
            print(f"[emulator] Auth failed: {exc}. Retrying in 5s…")
            await asyncio.sleep(5)
    raise RuntimeError("Cannot authenticate emulator")


def _generate_telemetry(device_id: str, scenario: str = "normal") -> dict:
    base = {
        "device_id": device_id,
        "firmware_version": "1.2.0",
        "tamper_flag": False,
        "transaction_rate": round(random.uniform(1, 15), 1),
        "voltage": round(random.uniform(4.9, 5.1), 2),
        "data_line_active": False,
    }
    if scenario == "tamper":
        base.update({"tamper_flag": True, "data_line_active": True, "voltage": round(random.uniform(4.0, 4.4), 2)})
    elif scenario == "firmware_old":
        base["firmware_version"] = "0.8.0"
    elif scenario == "high_rate":
        base["transaction_rate"] = round(random.uniform(55, 120), 1)
    return base


async def _emit_telemetry_loop():
    token = await _get_token()
    sent = 0

    # Register a few demo devices with the hub (best-effort)
    demo_devices = [
        ("demo-safecharge-plaza-001", "SafeCharge Plaza Bay 01"),
        ("demo-hillview-hub-002", "Hillview Hub Bay 02"),
        ("demo-eastgate-003", "Eastgate Station Bay 03"),
    ]
    # We use fixed UUIDs seeded from names so they're consistent across restarts
    device_ids = []
    for seed, name in demo_devices:
        # Use deterministic UUID from seed name
        d_id = str(uuid.uuid5(uuid.NAMESPACE_DNS, seed))
        device_ids.append((d_id, name))

    scenarios = ["normal", "normal", "normal", "normal", "firmware_old", "tamper", "high_rate"]

    while True:
        if sent > 0 and sent % 500 == 0:
            token = await _get_token()

        for d_id, name in device_ids:
            scenario = random.choice(scenarios)
            telemetry = _generate_telemetry(d_id, scenario)
            try:
                async with httpx.AsyncClient() as client:
                    r = await client.post(
                        f"{HUB_URL}/api/devices/{d_id}/telemetry",
                        json=telemetry,
                        headers={"Authorization": f"Bearer {token}"},
                        timeout=5,
                    )
                    if r.status_code == 200:
                        sent += 1
                    elif r.status_code == 404:
                        # Device not registered yet — register it first
                        await client.post(
                            f"{HUB_URL}/api/devices/register",
                            json={"device_name": name, "firmware_version": "1.2.0"},
                            headers={"Authorization": f"Bearer {token}"},
                            timeout=5,
                        )
            except Exception as exc:
                print(f"[emulator] Telemetry send failed for {name}: {exc}")

        await asyncio.sleep(30)  # Send every 30 seconds


@app.on_event("startup")
async def startup():
    asyncio.create_task(_emit_telemetry_loop())


@app.get("/health")
def health():
    return {"status": "ok", "note": "[SIMULATED DEVICE — not real hardware]"}


@app.get("/status")
def status():
    return {
        "message": "SafeCharge device emulator running.",
        "honesty": "This is a software emulator. No physical hardware is connected.",
    }
