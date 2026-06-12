"""SafeCharge device emulator — publishes realistic telemetry to the ThabaShield hub.

HONESTY: This is a SOFTWARE EMULATOR. No physical ESP32, USB ports, LEDs, or
buzzers are connected. All telemetry is synthetically generated. Real firmware
validation on actual silicon is future work.
"""
import asyncio
import os
import random

import httpx
from fastapi import FastAPI

HUB_URL = os.getenv("HUB_URL", "http://hub:8000")
SERVICE_EMAIL = os.getenv("SERVICE_ACCOUNT_EMAIL", "service@thabashield.local")
SERVICE_PASSWORD = os.getenv("SERVICE_ACCOUNT_PASSWORD")
if not SERVICE_PASSWORD:
    raise SystemExit(
        "[emulator] SERVICE_ACCOUNT_PASSWORD must be set in the environment — "
        "see .env.example for the required variables."
    )

app = FastAPI(title="SafeCharge Emulator [SIMULATED]")

# Demo devices, registered with the hub by name. The hub assigns the device_id;
# we look existing devices up by name on startup so restarts don't duplicate them.
_DEMO_DEVICE_NAMES = [
    "SafeCharge Plaza Bay 01",
    "Hillview Hub Bay 02",
    "Eastgate Station Bay 03",
]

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


async def _register_devices(token: str) -> dict[str, str]:
    """Ensure every demo device exists on the hub. Returns {device_name: device_id}.

    Registration is verified: a failed registration raises instead of silently
    pushing telemetry against a non-existent device.
    """
    headers = {"Authorization": f"Bearer {token}"}
    async with httpx.AsyncClient() as client:
        r = await client.get(f"{HUB_URL}/api/devices", headers=headers, timeout=10)
        r.raise_for_status()
        existing = {d["device_name"]: d["device_id"] for d in r.json()}

        ids: dict[str, str] = {}
        for name in _DEMO_DEVICE_NAMES:
            if name in existing:
                ids[name] = existing[name]
                continue
            reg = await client.post(
                f"{HUB_URL}/api/devices/register",
                json={"device_name": name, "firmware_version": "1.2.0"},
                headers=headers,
                timeout=10,
            )
            if reg.status_code != 201:
                raise RuntimeError(
                    f"Device registration failed for {name}: "
                    f"{reg.status_code} — {reg.text}"
                )
            ids[name] = reg.json()["device_id"]
            print(f"[emulator] Registered device '{name}' → {ids[name]}")
        return ids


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

    device_ids: dict[str, str] = {}
    while not device_ids:
        try:
            device_ids = await _register_devices(token)
        except Exception as exc:
            print(f"[emulator] Device registration failed: {exc}. Retrying in 10s…")
            await asyncio.sleep(10)

    scenarios = ["normal", "normal", "normal", "normal", "firmware_old", "tamper", "high_rate"]
    sent = 0

    while True:
        if sent > 0 and sent % 500 == 0:
            token = await _get_token()

        for name, d_id in device_ids.items():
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
                    elif r.status_code == 401:
                        token = await _get_token()
                    elif r.status_code == 404:
                        # Device deactivated or hub DB reset — re-register and verify
                        print(f"[emulator] '{name}' unknown to hub — re-registering")
                        device_ids = await _register_devices(token)
                    else:
                        print(f"[emulator] Telemetry rejected for '{name}': {r.status_code} — {r.text}")
            except Exception as exc:
                print(f"[emulator] Telemetry send failed for '{name}': {exc}")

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
