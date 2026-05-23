"""POPIA compliance: daily purge of expired documents.

Runs via APScheduler at 02:00 UTC daily. Logs each purge to audit_log.
"""
from datetime import datetime, timezone

from sqlalchemy import delete, select

from database import AsyncSessionLocal
from models.audit_log import AuditLog
from models.document import Document


async def purge_expired_documents() -> int:
    """Delete documents where expires_at < NOW(). Returns count deleted."""
    now = datetime.now(timezone.utc)
    async with AsyncSessionLocal() as db:
        # Count first for audit
        result = await db.execute(
            select(Document).where(Document.expires_at <= now)
        )
        expired = result.scalars().all()
        count = len(expired)

        if count:
            await db.execute(delete(Document).where(Document.expires_at <= now))

            log = AuditLog(
                actor_id=None,
                actor_email="system",
                action="popia_purge",
                target_type="document",
                target_id=None,
                extra={"purged_count": count, "purge_timestamp": now.isoformat()},
            )
            db.add(log)
            await db.commit()
            print(f"[POPIA] Purged {count} expired document(s).")
        else:
            print("[POPIA] No expired documents to purge.")

    return count
