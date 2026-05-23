"""Seed demo accounts for the BOLA proof (Beat 4 of DEMO_SCRIPT.md).

Run from the hub/ directory:
    python -m scripts.seed_demo

Or via Docker:
    docker compose exec hub python -m scripts.seed_demo

Prints DEMO_B_TOKEN and demo_a_doc_id to stdout ready to copy-paste into
the curl command in the demo script.
"""
import asyncio
import hashlib
import sys
import os
from datetime import datetime, timezone, timedelta

# Allow running from hub/ root without installing the package
sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))

from sqlalchemy import select

from config import settings
from core.security import create_access_token, hash_password
from database import AsyncSessionLocal
from models.document import Document
from models.event import Event
from models.user import User

DEMO_PASSWORD = "DemoPass123!"
DEMO_A_EMAIL = "demo_a@demo.local"
DEMO_B_EMAIL = "demo_b@demo.local"

_STUB_HASH = hashlib.sha256(b"thabashield-demo-document-placeholder").hexdigest()


async def seed() -> None:
    async with AsyncSessionLocal() as db:
        users: dict[str, User] = {}

        for email in (DEMO_A_EMAIL, DEMO_B_EMAIL):
            result = await db.execute(select(User).where(User.email == email))
            user = result.scalar_one_or_none()
            if user is None:
                user = User(
                    email=email,
                    hashed_password=hash_password(DEMO_PASSWORD),
                    role="analyst",
                    is_active=True,
                )
                db.add(user)
                await db.flush()
                print(f"[demo-seed] Created analyst: {email}")
            else:
                print(f"[demo-seed] Exists: {email}")
            users[email] = user

        await db.commit()
        for user in users.values():
            await db.refresh(user)

        demo_a = users[DEMO_A_EMAIL]
        demo_b = users[DEMO_B_EMAIL]

        # Ensure demo_a owns exactly one document
        result = await db.execute(
            select(Document).where(Document.owner_id == demo_a.id)
        )
        doc = result.scalar_one_or_none()

        if doc is None:
            # Emit a Secure Univio event first (event_id FK on document)
            event = Event(
                module="secure_univio",
                layer=1,
                status="verified",
                severity="info",
                title="Demo document: identity_verification.pdf",
                source_ref=_STUB_HASH,
                details={
                    "filename": "identity_verification.pdf",
                    "flags": [],
                    "risk_score": 0.0,
                },
                created_by=demo_a.id,
            )
            db.add(event)
            await db.flush()

            doc = Document(
                owner_id=demo_a.id,
                filename="identity_verification.pdf",
                mime_type="application/pdf",
                file_size_bytes=102400,
                sha256_hash=_STUB_HASH,
                risk_score=0.0,
                risk_label="verified",
                heuristic_flags=[],
                event_id=event.event_id,
                expires_at=datetime.now(timezone.utc) + timedelta(days=30),
            )
            db.add(doc)
            await db.commit()
            await db.refresh(doc)
            print(f"[demo-seed] Created document for demo_a: {doc.doc_id}")
        else:
            print(f"[demo-seed] Document exists for demo_a: {doc.doc_id}")

        demo_b_token = create_access_token(demo_b.id, demo_b.role)

        print()
        print("=" * 64)
        print(f"DEMO_B_TOKEN={demo_b_token}")
        print(f"demo_a_doc_id={doc.doc_id}")
        print()
        print("BOLA proof (paste into terminal, expected: 403):")
        print(f'  export DEMO_B_TOKEN="{demo_b_token}"')
        print(f"  curl -s -o /dev/null -w \"%{{http_code}}\\n\" \\")
        print(f'    -H "Authorization: Bearer $DEMO_B_TOKEN" \\')
        print(f"    http://localhost:{settings.HUB_PORT}/api/documents/{doc.doc_id}")
        print("=" * 64)


if __name__ == "__main__":
    asyncio.run(seed())
