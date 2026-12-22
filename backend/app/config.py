from dataclasses import dataclass
import os
from pathlib import Path

from dotenv import load_dotenv

BACKEND_DIR = Path(__file__).resolve().parent.parent
load_dotenv(BACKEND_DIR / ".env")


@dataclass(frozen=True)
class Settings:
    llm_provider: str
    llm_api_key: str
    llm_model: str
    llm_base_url: str
    frontend_origins: list[str]
    max_request_chars: int
    llm_timeout_seconds: float
    llm_max_tokens: int
    rate_limit_per_minute: int


def _parse_origins(raw: str) -> list[str]:
    origins = [item.strip().rstrip("/") for item in raw.split(",") if item.strip()]
    return origins or ["http://localhost:5173"]


def _parse_int(name: str, default: int, minimum: int = 1) -> int:
    raw = os.getenv(name, "").strip()
    if not raw:
        return default
    try:
        value = int(raw)
    except ValueError:
        return default
    return max(minimum, value)


def _parse_float(name: str, default: float, minimum: float = 1.0) -> float:
    raw = os.getenv(name, "").strip()
    if not raw:
        return default
    try:
        value = float(raw)
    except ValueError:
        return default
    return max(minimum, value)


def get_settings() -> Settings:
    provider = os.getenv("LLM_PROVIDER", "openai_compatible").strip().lower()
    if provider not in {"openai_compatible", "gemini"}:
        provider = "openai_compatible"

    default_model = "gemini-2.0-flash" if provider == "gemini" else "gpt-4o-mini"
    default_base_url = (
        "https://generativelanguage.googleapis.com/v1beta"
        if provider == "gemini"
        else "https://api.openai.com/v1"
    )

    api_key = os.getenv("LLM_API_KEY", "").strip()
    if api_key == "your_secret_key":
        api_key = ""

    return Settings(
        llm_provider=provider,
        llm_api_key=api_key,
        llm_model=os.getenv("LLM_MODEL", default_model).strip() or default_model,
        llm_base_url=(
            os.getenv("LLM_BASE_URL", default_base_url).strip().rstrip("/")
            or default_base_url
        ),
        frontend_origins=_parse_origins(
            os.getenv("FRONTEND_ORIGIN", "http://localhost:5173")
        ),
        max_request_chars=_parse_int("MAX_REQUEST_CHARS", 12000, minimum=100),
        llm_timeout_seconds=_parse_float("LLM_TIMEOUT_SECONDS", 45.0, minimum=5.0),
        llm_max_tokens=_parse_int("LLM_MAX_TOKENS", 2200, minimum=256),
        rate_limit_per_minute=_parse_int("RATE_LIMIT_PER_MINUTE", 30, minimum=1),
    )
