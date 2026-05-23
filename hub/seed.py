"""Seed admin and service accounts on first startup (idempotent)."""
import asyncio

from sqlalchemy import select

from config import settings
from core.security import hash_password
from database import AsyncSessionLocal
from models.user import User


async def seed_users() -> None:
    async with AsyncSessionLocal() as db:
        for email, password, role in [
            (settings.ADMIN_EMAIL, settings.ADMIN_PASSWORD, "admin"),
            (settings.SERVICE_ACCOUNT_EMAIL, settings.SERVICE_ACCOUNT_PASSWORD, "analyst"),
        ]:
            result = await db.execute(select(User).where(User.email == email))
            if result.scalar_one_or_none() is None:
                user = User(
                    email=email,
                    hashed_password=hash_password(password),
                    role=role,
                    is_active=True,
                )
                db.add(user)
                print(f"[seed] Created {role} account: {email}")
            else:
                print(f"[seed] Account already exists: {email}")
        await db.commit()


if __name__ == "__main__":
    asyncio.run(seed_users())
