import json
import re
from typing import Any

from pydantic import ValidationError

from .schemas import AnalysisResponse


class EmptyRequestError(ValueError):
    """Raised when the submitted project request is empty or whitespace-only."""


class PayloadTooLargeError(ValueError):
    """Raised when the submitted project request exceeds the character limit."""


def validate_project_request(project_request: str, max_chars: int) -> str:
    """Validate input boundaries while preserving the original string verbatim."""
    if not isinstance(project_request, str) or not project_request.strip():
        raise EmptyRequestError("Please paste a project request before analysing.")

    if len(project_request) > max_chars:
        raise PayloadTooLargeError(
            f"Request is {len(project_request):,} characters, which exceeds the "
            f"{max_chars:,}-character limit. Shorten the message or remove unrelated "
            "email history and try again."
        )

    return project_request


def normalise_for_match(value: str) -> str:
    """Apply conservative whitespace and case normalisation for quote matching."""
    return " ".join(value.split()).casefold()


def evidence_is_present(original: str, evidence: str) -> bool:
    """Verify that an evidence quote appears verbatim in the original request."""
    norm_evidence = normalise_for_match(evidence)
    if not norm_evidence:
        return False

    # Reject synthetic ellipses unless literally present in the source text.
    if ("..." in evidence and "..." not in original) or (
        "\u2026" in evidence and "\u2026" not in original
    ):
        return False

    return norm_evidence in normalise_for_match(original)


def extract_json_object(raw_text: str) -> dict[str, Any]:
    """Parse a JSON object from model output, allowing clean code-fence stripping."""
    if not isinstance(raw_text, str) or not raw_text.strip():
        raise ValueError("Model returned an empty response.")

    cleaned = raw_text.strip()
    fence_match = re.fullmatch(r"```(?:json)?\s*([\s\S]*?)\s*```", cleaned, re.IGNORECASE)
    if fence_match:
        cleaned = fence_match.group(1).strip()

    try:
        parsed = json.loads(cleaned)
    except json.JSONDecodeError as exc:
        raise ValueError(f"Model output is not valid JSON: {exc.msg}") from exc

    if not isinstance(parsed, dict):
        raise ValueError("Model output must be a single JSON object.")

    return parsed


def validate_analysis_response(
    raw_data: dict[str, Any],
    original_request: str,
) -> tuple[AnalysisResponse | None, list[str]]:
    """Validate schema compliance, original text integrity, and evidence quotes."""
    try:
        analysis = AnalysisResponse.model_validate(raw_data)
    except ValidationError as exc:
        issues = []
        for error in exc.errors()[:12]:
            loc = ".".join(str(part) for part in error.get("loc", ()))
            msg = error.get("msg", "Invalid value")
            issues.append(f"Schema error at '{loc}': {msg}")
        return None, issues

    issues: list[str] = []

    if analysis.original_request != original_request:
        issues.append(
            "original_request does not match the submitted client request verbatim."
        )

    for idx, item in enumerate(analysis.confirmed_requirements):
        if not evidence_is_present(original_request, item.evidence):
            issues.append(
                f"confirmed_requirements[{idx}].evidence ({item.evidence!r}) was not found "
                "as an exact substring in original_request."
            )

    for idx, item in enumerate(analysis.unclear_requirements):
        if not evidence_is_present(original_request, item.evidence):
            issues.append(
                f"unclear_requirements[{idx}].evidence ({item.evidence!r}) was not found "
                "as an exact substring in original_request."
            )

    for idx, term in enumerate(analysis.vague_terms):
        if not evidence_is_present(original_request, term.evidence):
            issues.append(
                f"vague_terms[{idx}].evidence ({term.evidence!r}) was not found "
                "as an exact substring in original_request."
            )

    for idx, missing in enumerate(analysis.missing_information):
        if missing.evidence is not None:
            issues.append(f"missing_information[{idx}].evidence must be null.")

    if not analysis.confirmed_requirements and analysis.deliverables_checklist:
        issues.append(
            "deliverables_checklist must be empty when confirmed_requirements is empty."
        )

    if issues:
        return None, issues

    return analysis, []
