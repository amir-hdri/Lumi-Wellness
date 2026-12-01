from contextlib import asynccontextmanager
import logging
import os
import time

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.config import settings
from app.database import Base, engine
from app.responses import error_response, success_response
from app.routers import (
    analytics,
    readiness,
    auth,
    branches,
    checkins,
    dashboard,
    exercises,
    goals,
    membership_plans,
    memberships,
    messages,
    notifications,
    payments,
    training_programs,
    users,
)
from app.seed import seed_database
from app.operations import check_database

# The app logger has no handlers of its own: without basicConfig its INFO
# records (the request log below) are silently dropped, and only uvicorn's
# access log would remain.
logging.basicConfig(
    level=settings.log_level,
    format="%(asctime)s %(levelname)s [%(name)s] %(message)s",
)


class RequestLoggingMiddleware:
    """One structured line per request: method, path, status, duration.

    The observability floor: without it, a slow or failing endpoint is only
    visible through user reports. Pure ASGI (not BaseHTTPMiddleware) so the
    streaming responses and exception handling stay untouched. Health probes
    are skipped — they run every few seconds and would drown the log.
    """

    def __init__(self, app):
        self.app = app

    async def __call__(self, scope, receive, send):
        if scope["type"] != "http":
            await self.app(scope, receive, send)
            return

        started = time.perf_counter()
        status: dict = {}

        async def send_wrapped(message):
            if message["type"] == "http.response.start":
                status["code"] = message["status"]
            await send(message)

        try:
            await self.app(scope, receive, send_wrapped)
        finally:
            path = scope.get("path", "")
            if path not in {"/health", "/ready"}:
                duration_ms = (time.perf_counter() - started) * 1000
                logging.getLogger("lumi-wellness").info(
                    "%s %s -> %s (%.0f ms)",
                    scope.get("method", "?"),
                    path,
                    status.get("code", "?"),
                    duration_ms,
                )


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    # Local/dev and test runs create any missing table so a fresh checkout just
    # works. Production must go through Alembic only: create_all there would
    # silently add tables/columns that no migration knows about, and /ready's
    # revision check would still report the database as current.
    if not settings.is_production:
        Base.metadata.create_all(bind=engine)
    # Seed only in pytest test runs or explicit SEED_DEMO_DATA opt-in
    if settings.SEED_DEMO_DATA or os.environ.get("PYTEST_CURRENT_TEST"):
        try:
            seed_database()
        except Exception:
            logging.getLogger("lumi-wellness").exception("Database seed failed")
    yield
    # Shutdown — nothing to clean up for SQLite


app = FastAPI(
    title="Gym Management API",
    description="Backend API for gym management application",
    version="1.0.0",
    docs_url="/docs" if not settings.is_production else None,
    redoc_url="/redoc" if not settings.is_production else None,
    lifespan=lifespan,
)

app.add_middleware(RequestLoggingMiddleware)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_origin_regex=settings.cors_origin_regex,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(readiness.router)
app.include_router(users.router)
app.include_router(branches.router)
app.include_router(membership_plans.router)
app.include_router(memberships.router)
app.include_router(exercises.router)
app.include_router(training_programs.router)
app.include_router(goals.router)
app.include_router(checkins.router)
app.include_router(payments.router)
app.include_router(dashboard.router)
# Analytics shares the /dashboard prefix — included after it so the existing
# dashboard reads keep priority on overlapping paths.
app.include_router(analytics.router)
app.include_router(notifications.router)
app.include_router(messages.router)


@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    # Don't mask HTTPException — let FastAPI handle it
    from fastapi import HTTPException as FastHTTPException

    if isinstance(exc, FastHTTPException):
        raise exc
    import logging

    logging.getLogger("lumi-wellness").exception("Unhandled exception on %s: %s", request.url.path, exc)
    return JSONResponse(
        status_code=500,
        content={"success": False, "error": "Internal server error", "statusCode": 500},
    )


@app.get("/health")
def health():
    return success_response(data={"status": "ok", "version": "1.0.0"}, message="healthy")


@app.get("/ready")
def ready():
    try:
        with engine.connect() as connection:
            available = check_database(connection, require_migrations=settings.is_production)
    except Exception:
        available = False
    if not available:
        return JSONResponse(
            status_code=503, headers={"Cache-Control": "no-store"},
            content={"success": False, "error": "Database is not ready", "statusCode": 503},
        )
    return JSONResponse(
        headers={"Cache-Control": "no-store"},
        content=success_response(data={"status": "ready"}, message="ready"),
    )


@app.get("/")
def root():
    return {"message": "Gym Management API", "version": "1.0.0", "docs": "/docs"}
