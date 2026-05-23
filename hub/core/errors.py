"""Global exception handlers — never leak stack traces or internal details to clients."""
from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException as StarletteHTTPException


def register_error_handlers(app: FastAPI) -> None:
    @app.exception_handler(StarletteHTTPException)
    async def http_exception_handler(request: Request, exc: StarletteHTTPException):
        return JSONResponse(
            status_code=exc.status_code,
            content={"detail": exc.detail or _default_message(exc.status_code)},
        )

    @app.exception_handler(Exception)
    async def generic_exception_handler(request: Request, exc: Exception):
        # Log the real error server-side (stdout — picked up by docker logs)
        import traceback
        print(f"[ERROR] Unhandled exception on {request.method} {request.url.path}:")
        traceback.print_exc()
        return JSONResponse(
            status_code=500,
            content={"detail": "An internal error occurred. Please try again later."},
        )


def _default_message(status_code: int) -> str:
    messages = {
        400: "Bad request.",
        401: "Authentication required.",
        403: "You do not have permission to perform this action.",
        404: "The requested resource was not found.",
        405: "Method not allowed.",
        409: "Conflict with existing resource.",
        413: "Request entity too large.",
        422: "Validation error.",
        429: "Too many requests. Please slow down.",
        500: "An internal error occurred.",
    }
    return messages.get(status_code, "An error occurred.")
