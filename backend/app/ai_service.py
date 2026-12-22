from collections.abc import Awaitable, Callable

import httpx

from .config import Settings
from .prompts import SYSTEM_PROMPT, build_repair_prompt, build_user_prompt
from .schemas import AnalysisResponse
from .validators import extract_json_object, validate_analysis_response


class AIServiceError(Exception):
    """Base error mapped cleanly to safe HTTP responses."""

    def __init__(self, message: str, status_code: int) -> None:
        super().__init__(message)
        self.message = message
        self.status_code = status_code


class ProviderNotConfiguredError(AIServiceError):
    def __init__(self) -> None:
        super().__init__(
            "The analysis service is not configured. Set LLM_API_KEY in backend/.env "
            "and restart the backend server.",
            status_code=503,
        )


class ProviderRateLimitError(AIServiceError):
    def __init__(self) -> None:
        super().__init__(
            "The AI model provider rate limit was reached. Wait a moment and retry.",
            status_code=429,
        )


class ProviderTimeoutError(AIServiceError):
    def __init__(self) -> None:
        super().__init__(
            "The analysis timed out before the model finished responding. Please retry.",
            status_code=504,
        )


class ProviderUnavailableError(AIServiceError):
    def __init__(
        self,
        message: str = "The AI model provider is temporarily unavailable. Please retry.",
    ) -> None:
        super().__init__(message, status_code=503)


class InvalidModelResponseError(AIServiceError):
    def __init__(
        self,
        message: str = (
            "The model returned a response that could not be verified against your "
            "request text. Please retry."
        ),
    ) -> None:
        super().__init__(message, status_code=502)


CompletionCallable = Callable[[str, str], Awaitable[str]]


async def _call_openai_compatible(
    system_prompt: str,
    user_prompt: str,
    settings: Settings,
) -> str:
    url = f"{settings.llm_base_url}/chat/completions"
    headers = {
        "Authorization": f"Bearer {settings.llm_api_key}",
        "Content-Type": "application/json",
    }
    payload = {
        "model": settings.llm_model,
        "temperature": 0.1,
        "max_tokens": settings.llm_max_tokens,
        "response_format": {"type": "json_object"},
        "messages": [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt},
        ],
    }

    try:
        async with httpx.AsyncClient(timeout=settings.llm_timeout_seconds) as client:
            response = await client.post(url, headers=headers, json=payload)
    except httpx.TimeoutException as exc:
        raise ProviderTimeoutError() from exc
    except httpx.RequestError as exc:
        raise ProviderUnavailableError() from exc

    if response.status_code == 429:
        raise ProviderRateLimitError()
    if response.status_code == 401:
        raise ProviderUnavailableError(
            "Authentication with the AI model provider failed. Check LLM_API_KEY."
        )
    if response.status_code == 403:
        err_code = ""
        try:
            err_body = response.json().get("error", {})
            err_code = str(err_body.get("code", "")).lower()
        except ValueError:
            err_code = ""
        if "model" in err_code:
            raise InvalidModelResponseError(
                f"The configured API key does not have access to model "
                f"'{settings.llm_model}'. Update LLM_MODEL in backend/.env."
            )
        raise ProviderUnavailableError(
            "The AI model provider denied access to this request. Check LLM_API_KEY "
            "permissions and LLM_MODEL."
        )
    if response.status_code >= 500:
        raise ProviderUnavailableError()
    if response.status_code >= 400:
        raise InvalidModelResponseError(
            "The AI model provider rejected the request configuration. Check LLM_MODEL "
            "and LLM_BASE_URL."
        )

    try:
        body = response.json()
        content = body["choices"][0]["message"]["content"]
    except (ValueError, KeyError, IndexError, TypeError) as exc:
        raise InvalidModelResponseError(
            "The AI model provider returned an unexpected response envelope."
        ) from exc

    if not isinstance(content, str):
        raise InvalidModelResponseError()

    return content


async def _call_gemini(
    system_prompt: str,
    user_prompt: str,
    settings: Settings,
) -> str:
    url = (
        f"{settings.llm_base_url}/models/{settings.llm_model}:generateContent"
    )
    headers = {
        "Content-Type": "application/json",
        "x-goog-api-key": settings.llm_api_key,
    }
    payload = {
        "system_instruction": {"parts": [{"text": system_prompt}]},
        "contents": [{"role": "user", "parts": [{"text": user_prompt}]}],
        "generationConfig": {
            "temperature": 0.1,
            "maxOutputTokens": settings.llm_max_tokens,
            "responseMimeType": "application/json",
        },
    }

    try:
        async with httpx.AsyncClient(timeout=settings.llm_timeout_seconds) as client:
            response = await client.post(url, headers=headers, json=payload)
    except httpx.TimeoutException as exc:
        raise ProviderTimeoutError() from exc
    except httpx.RequestError as exc:
        raise ProviderUnavailableError() from exc

    if response.status_code == 429:
        raise ProviderRateLimitError()
    if response.status_code in {401, 403}:
        raise ProviderUnavailableError(
            "Authentication with the Gemini API failed. Check LLM_API_KEY."
        )
    if response.status_code >= 500:
        raise ProviderUnavailableError()
    if response.status_code >= 400:
        raise InvalidModelResponseError(
            "The Gemini API rejected the request configuration. Check LLM_MODEL."
        )

    try:
        body = response.json()
        parts = body["candidates"][0]["content"]["parts"]
        content = "".join(part.get("text", "") for part in parts if isinstance(part, dict))
    except (ValueError, KeyError, IndexError, TypeError) as exc:
        raise InvalidModelResponseError(
            "The Gemini API returned an unexpected response envelope."
        ) from exc

    if not content.strip():
        raise InvalidModelResponseError()

    return content


async def call_model(
    system_prompt: str,
    user_prompt: str,
    settings: Settings,
) -> str:
    if not settings.llm_api_key:
        raise ProviderNotConfiguredError()

    if settings.llm_provider == "gemini":
        return await _call_gemini(system_prompt, user_prompt, settings)

    return await _call_openai_compatible(system_prompt, user_prompt, settings)


async def analyze_project_request(
    project_request: str,
    settings: Settings,
    completion_fn: CompletionCallable | None = None,
) -> AnalysisResponse:
    """Run the structured analysis pipeline with one validation-guided repair retry."""

    async def invoke(user_prompt: str) -> str:
        if completion_fn is not None:
            return await completion_fn(SYSTEM_PROMPT, user_prompt)
        return await call_model(SYSTEM_PROMPT, user_prompt, settings)

    first_output = await invoke(build_user_prompt(project_request))
    issues: list[str]

    try:
        first_data = extract_json_object(first_output)
        analysis, issues = validate_analysis_response(first_data, project_request)
        if analysis is not None:
            return analysis
    except ValueError as exc:
        issues = [str(exc)]

    # Single repair retry when output is malformed or fails evidence/schema checks.
    repair_prompt = build_repair_prompt(project_request, first_output, issues)
    repaired_output = await invoke(repair_prompt)

    try:
        repaired_data = extract_json_object(repaired_output)
    except ValueError as exc:
        raise InvalidModelResponseError(
            "The model returned malformed JSON twice. Please retry your request."
        ) from exc

    repaired_analysis, repair_issues = validate_analysis_response(
        repaired_data, project_request
    )
    if repaired_analysis is None:
        raise InvalidModelResponseError(
            "The model response failed evidence and schema verification after retry. "
            "No unverified result was returned. Please retry."
        )

    return repaired_analysis
