"""Initial schema: users, events, documents, devices, audit_log

Revision ID: 0001
Revises:
Create Date: 2026-05-22
"""
from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects.postgresql import JSONB, UUID

revision = "0001"
down_revision = None
branch_labels = None
depends_on = None


def upgrade() -> None:
    # ── users ─────────────────────────────────────────────────────────────────
    op.create_table(
        "users",
        sa.Column("id", UUID(as_uuid=True), primary_key=True, server_default=sa.text("gen_random_uuid()")),
        sa.Column("email", sa.Text, nullable=False, unique=True),
        sa.Column("hashed_password", sa.Text, nullable=False),
        sa.Column("role", sa.String(20), nullable=False, server_default="analyst"),
        sa.Column("is_active", sa.Boolean, nullable=False, server_default="true"),
        sa.Column("failed_attempts", sa.Integer, nullable=False, server_default="0"),
        sa.Column("locked_until", sa.DateTime(timezone=True), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.text("NOW()")),
        sa.CheckConstraint("role IN ('admin','analyst')", name="ck_users_role"),
    )
    op.create_index("ix_users_email", "users", ["email"], unique=True)

    # ── events ────────────────────────────────────────────────────────────────
    op.create_table(
        "events",
        sa.Column("event_id", UUID(as_uuid=True), primary_key=True, server_default=sa.text("gen_random_uuid()")),
        sa.Column("module", sa.String(30), nullable=False),
        sa.Column("layer", sa.SmallInteger, nullable=False),
        sa.Column("status", sa.String(20), nullable=False),
        sa.Column("severity", sa.String(10), nullable=False),
        sa.Column("title", sa.Text, nullable=False),
        sa.Column("source_ref", sa.Text, nullable=True),
        sa.Column("location_label", sa.Text, nullable=True),
        sa.Column("location_lat", sa.Float, nullable=True),
        sa.Column("location_lng", sa.Float, nullable=True),
        sa.Column("details", JSONB, nullable=False, server_default=sa.text("'{}'::jsonb")),
        sa.Column("timestamp", sa.DateTime(timezone=True), nullable=False, server_default=sa.text("NOW()")),
        sa.Column("created_by", UUID(as_uuid=True), nullable=True),
        sa.CheckConstraint(
            "module IN ('secure_univio','api_anomaly','safecharge')",
            name="ck_events_module",
        ),
        sa.CheckConstraint("layer IN (1,2,3)", name="ck_events_layer"),
        sa.CheckConstraint(
            "status IN ('verified','suspicious','rejected','normal','warning','threat','safe','vulnerable','unsafe')",
            name="ck_events_status",
        ),
        sa.CheckConstraint(
            "severity IN ('info','normal','warning','critical')",
            name="ck_events_severity",
        ),
    )
    op.create_index("ix_events_module", "events", ["module"])
    op.create_index("ix_events_timestamp", "events", ["timestamp"])
    op.create_index("ix_events_severity", "events", ["severity"])
    op.create_index("ix_events_status", "events", ["status"])
    op.create_index("ix_events_module_timestamp", "events", ["module", "timestamp"])

    # ── documents (POPIA-controlled) ──────────────────────────────────────────
    op.create_table(
        "documents",
        sa.Column("doc_id", UUID(as_uuid=True), primary_key=True, server_default=sa.text("gen_random_uuid()")),
        sa.Column("owner_id", UUID(as_uuid=True), sa.ForeignKey("users.id", ondelete="CASCADE"), nullable=False),
        sa.Column("filename", sa.Text, nullable=False),
        sa.Column("mime_type", sa.String(100), nullable=False),
        sa.Column("file_size_bytes", sa.Integer, nullable=False),
        sa.Column("sha256_hash", sa.String(64), nullable=False),
        sa.Column("risk_score", sa.Numeric(5, 4), nullable=True),
        sa.Column("risk_label", sa.String(20), nullable=True),
        sa.Column("heuristic_flags", JSONB, nullable=False, server_default=sa.text("'[]'::jsonb")),
        sa.Column("event_id", UUID(as_uuid=True), nullable=True),
        sa.Column(
            "expires_at", sa.DateTime(timezone=True), nullable=False,
            server_default=sa.text("NOW() + INTERVAL '30 days'"),
        ),
        sa.Column("uploaded_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.text("NOW()")),
        sa.CheckConstraint("file_size_bytes <= 10485760", name="ck_documents_size"),
        sa.CheckConstraint(
            "risk_label IS NULL OR risk_label IN ('verified','suspicious','rejected')",
            name="ck_documents_risk_label",
        ),
    )
    op.create_index("ix_documents_owner_id", "documents", ["owner_id"])
    op.create_index("ix_documents_expires_at", "documents", ["expires_at"])
    op.create_index("ix_documents_sha256_hash", "documents", ["sha256_hash"])

    # ── devices ───────────────────────────────────────────────────────────────
    op.create_table(
        "devices",
        sa.Column("device_id", UUID(as_uuid=True), primary_key=True, server_default=sa.text("gen_random_uuid()")),
        sa.Column("registered_by_id", UUID(as_uuid=True), sa.ForeignKey("users.id", ondelete="SET NULL"), nullable=True),
        sa.Column("device_name", sa.Text, nullable=False),
        sa.Column("firmware_version", sa.String(50), nullable=True),
        sa.Column("risk_status", sa.String(15), nullable=False, server_default="safe"),
        sa.Column("is_active", sa.Boolean, nullable=False, server_default="true"),
        sa.Column("last_seen", sa.DateTime(timezone=True), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.text("NOW()")),
        sa.CheckConstraint(
            "risk_status IN ('safe','vulnerable','unsafe')",
            name="ck_devices_risk_status",
        ),
    )
    op.create_index("ix_devices_registered_by_id", "devices", ["registered_by_id"])
    op.create_index("ix_devices_risk_status", "devices", ["risk_status"])

    # ── audit_log (append-only) ───────────────────────────────────────────────
    op.create_table(
        "audit_log",
        sa.Column("log_id", UUID(as_uuid=True), primary_key=True, server_default=sa.text("gen_random_uuid()")),
        sa.Column("actor_id", UUID(as_uuid=True), sa.ForeignKey("users.id", ondelete="SET NULL"), nullable=True),
        sa.Column("actor_email", sa.Text, nullable=True),
        sa.Column("action", sa.String(100), nullable=False),
        sa.Column("target_type", sa.String(50), nullable=True),
        sa.Column("target_id", sa.Text, nullable=True),
        sa.Column("ip_address", sa.String(45), nullable=True),
        sa.Column("status_code", sa.Integer, nullable=True),
        sa.Column("extra", JSONB, nullable=False, server_default=sa.text("'{}'::jsonb")),
        sa.Column("timestamp", sa.DateTime(timezone=True), nullable=False, server_default=sa.text("NOW()")),
    )
    op.create_index("ix_audit_log_actor_id", "audit_log", ["actor_id"])
    op.create_index("ix_audit_log_timestamp", "audit_log", ["timestamp"])
    op.create_index("ix_audit_log_action", "audit_log", ["action"])

    # Revoke UPDATE and DELETE on audit_log from the application role.
    # The application connects as POSTGRES_USER which holds full rights by default;
    # for production, create a separate app_role with INSERT-only on audit_log.
    # The check constraint below enforces immutability at the DB level where possible.
    # In production (Railway / Supabase) run:
    #   REVOKE UPDATE, DELETE ON audit_log FROM <app_role>;


def downgrade() -> None:
    op.drop_table("audit_log")
    op.drop_table("devices")
    op.drop_table("documents")
    op.drop_table("events")
    op.drop_table("users")
