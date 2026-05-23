"""Reject oversized request bodies before they are read into memory.

Cap: 1 MB for JSON/form API endpoints.
Multipart uploads (document uploads) are exempt — they have their own
10 MB cap enforced in the documents router after the body streams in.

This prevents memory exhaustion via large JSON payloads on endpoints like
POST /api/auth/login or POST /api/events/ingest (OWASP API4).
"""
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.requests import Request
from starlette.responses import JSONResponse

_MAX_JSON_BYTES = 1 * 1024 * 1024  # 1 MB


class MaxBodySizeMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        content_type = request.headers.get("content-type", "")
        # Multipart uploads have their own cap — skip
        if "multipart/form-data" in content_type:
            return await call_next(request)

        content_length = request.headers.get("content-length")
        if content_length is not None:
            try:
                if int(content_length) > _MAX_JSON_BYTES:
                    return JSONResponse(
                        status_code=413,
                        content={"detail": "Request entity too large. Maximum body size is 1 MB."},
                    )
            except ValueError:
                pass  # malformed Content-Length — let the framework handle it

        return await call_next(request)
