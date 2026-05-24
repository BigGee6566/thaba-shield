from contextlib import asynccontextmanager

from apscheduler.schedulers.asyncio import AsyncIOScheduler
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from slowapi import _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded

from config import settings
from core.errors import register_error_handlers
from core.rate_limiter import limiter
from middleware.security_headers import SecurityHeadersMiddleware
from middleware.audit_middleware import AuditMiddleware
from middleware.max_body_size import MaxBodySizeMiddleware

_scheduler = AsyncIOScheduler()


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Start POPIA purge scheduler (daily at 02:00 UTC)
    from services.purge_documents import purge_expired_documents
    _scheduler.add_job(purge_expired_documents, "cron", hour=2, minute=0)
    _scheduler.start()
    yield
    _scheduler.shutdown(wait=False)
    from database import engine
    await engine.dispose()


app = FastAPI(
    title="ThabaShield Hub",
    version="1.0.0",
    openapi_url="/api/openapi.json",
    docs_url="/api/docs" if settings.ENVIRONMENT == "development" else None,
    redoc_url=None,
    lifespan=lifespan,
)

# ── Middleware (outermost first) ───────────────────────────────────────────────
app.add_middleware(AuditMiddleware)
app.add_middleware(MaxBodySizeMiddleware)
app.add_middleware(SecurityHeadersMiddleware)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_origin_regex=r"https://.*\.vercel\.app",
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type", "Accept"],
)

# SlowAPI rate limiting
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

# Generic error handlers (no stack traces to client)
register_error_handlers(app)

# ── Routers ───────────────────────────────────────────────────────────────────
# Imported here (after middleware) to avoid circular imports
from routers import auth, users, events, documents, devices, audit  # noqa: E402

app.include_router(auth.router,      prefix="/api/auth",      tags=["auth"])
app.include_router(users.router,     prefix="/api/users",     tags=["users"])
app.include_router(events.router,    prefix="/api/events",    tags=["events"])
app.include_router(documents.router, prefix="/api/documents", tags=["documents"])
app.include_router(devices.router,   prefix="/api/devices",   tags=["devices"])
app.include_router(audit.router,     prefix="/api/audit",     tags=["audit"])

# ── Health (no auth — used by Docker healthcheck) ─────────────────────────────
@app.get("/health", tags=["health"])
async def health():
    from core.security import blocklist_size
    from ml.isolation_forest import is_trained
    return {
        "status": "ok",
        "jti_blocklist_size": blocklist_size(),
        "ml_model_trained": is_trained(),
    }
