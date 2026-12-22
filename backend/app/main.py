from collections import defaultdict, deque
import logging
import time

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from .ai_service import AIServiceError, analyze_project_request
from .config import get_settings
from .schemas import AnalysisResponse, AnalyzeRequest, HealthResponse
from .validators import (
    EmptyRequestError,
    PayloadTooLargeError,
    validate_project_request,
)

logger = logging.getLogger("briefready")
logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")

settings = get_settings()

app = FastAPI(
    title="BriefReady API",
    version="1.0.0",
    description="Analyses client project requests into structured, evidence-grounded briefs.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.frontend_origins,
    allow_credentials=False,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type"],
)

# Lightweight per-client sliding window limiter (no external DB needed for MVP).
_request_timestamps: dict[str, deque[float]] = defaultdict(deque)


def _check_rate_limit(client_id: str, limit: int, window_seconds: int = 60) -> bool:
    now = time.monotonic()
    bucket = _request_timestamps[client_id]
    while bucket and now - bucket[0] > window_seconds:
        bucket.popleft()
    if len(bucket) >= limit:
        return False
    bucket.append(now)
    return True


@app.exception_handler(Exception)
async def unhandled_exception_handler(request: Request, exc: Exception) -> JSONResponse:
    logger.error("Unhandled error on %s %s: %s", request.method, request.url.path, type(exc).__name__)
    return JSONResponse(
        status_code=500,
        content={"detail": "An unexpected server error occurred. Please try again."},
    )


@app.get("/health", response_model=HealthResponse)
async def health_check() -> HealthResponse:
    return HealthResponse(status="ok", service="briefready-api")


@app.post(
    "/analyze",
    response_model=AnalysisResponse,
    responses={
        400: {"description": "Request text is empty or invalid."},
        413: {"description": "Request exceeds the configured character limit."},
        429: {"description": "Rate limit exceeded."},
        502: {"description": "Model output failed JSON, schema, or evidence verification."},
        503: {"description": "Model provider is not configured or temporarily unavailable."},
        504: {"description": "Model request timed out."},
    },
)
async def analyze(payload: AnalyzeRequest, request: Request) -> AnalysisResponse | JSONResponse:
    started = time.perf_counter()
    active_settings = get_settings()
    client_ip = request.client.host if request.client else "unknown"

    if not _check_rate_limit(client_ip, active_settings.rate_limit_per_minute):
        return JSONResponse(
            status_code=429,
            content={"detail": "Too many requests. Please wait a minute and try again."},
        )

    try:
        original_request = validate_project_request(
            payload.project_request,
            active_settings.max_request_chars,
        )
    except EmptyRequestError as exc:
        return JSONResponse(status_code=400, content={"detail": str(exc)})
    except PayloadTooLargeError as exc:
        return JSONResponse(status_code=413, content={"detail": str(exc)})

    try:
        result = await analyze_project_request(original_request, active_settings)
    except AIServiceError as exc:
        elapsed_ms = round((time.perf_counter() - started) * 1000)
        # Avoid logging raw client message content for privacy.
        logger.warning(
            "Analysis failed status=%s chars=%d elapsed_ms=%d",
            exc.status_code,
            len(original_request),
            elapsed_ms,
        )
        return JSONResponse(status_code=exc.status_code, content={"detail": exc.message})

    elapsed_ms = round((time.perf_counter() - started) * 1000)
    logger.info(
        "Analysis succeeded chars=%d confirmed=%d unclear=%d missing=%d elapsed_ms=%d",
        len(original_request),
        len(result.confirmed_requirements),
        len(result.unclear_requirements),
        len(result.missing_information),
        elapsed_ms,
    )
    return result
