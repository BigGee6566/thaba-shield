"""Seed and sync accounts on every startup (idempotent upsert)."""
import asyncio

from sqlalchemy import select, update

from config import settings
from core.security import hash_password
from database import AsyncSessionLocal
from models.user import User


async def seed_users() -> None:
    async with AsyncSessionLocal() as db:
        for email, password, role in [
            (settings.ADMIN_EMAIL,           settings.ADMIN_PASSWORD,           "admin"),
            (settings.SERVICE_ACCOUNT_EMAIL, settings.SERVICE_ACCOUNT_PASSWORD, "analyst"),
            ("asenathi@thabashield.local",   "Asenathi@thaba",                  "analyst"),
            ("yongama@thabashield.local",    "Yongama@thaba",                   "analyst"),
            ("lulo.admin@thabashield.local", "Lulo@thaba",                      "admin"),
        ]:
            result = await db.execute(select(User).where(User.email == email))
            existing = result.scalar_one_or_none()
            if existing is None:
                db.add(User(
                    email=email,
                    hashed_password=hash_password(password),
                    role=role,
                    is_active=True,
                ))
                print(f"[seed] Created {role} account: {email}")
            else:
                await db.execute(
                    update(User)
                    .where(User.email == email)
                    .values(
                        hashed_password=hash_password(password),
                        failed_attempts=0,
                        locked_until=None,
                    )
                )
                print(f"[seed] Synced password for {role} account: {email}")
        await db.commit()


if __name__ == "__main__":
    asyncio.run(seed_users())
