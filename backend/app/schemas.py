from typing import Literal

from pydantic import BaseModel, ConfigDict, Field

Status = Literal["Confirmed", "Unclear", "Missing"]
Priority = Literal["High", "Medium", "Low"]


class AnalyzeRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    project_request: str = Field(
        ...,
        description="Raw plain-text client project request pasted by the user.",
    )


class HealthResponse(BaseModel):
    status: Literal["ok"] = "ok"
    service: Literal["briefready-api"] = "briefready-api"


class ConfirmedRequirement(BaseModel):
    model_config = ConfigDict(extra="forbid")

    requirement: str = Field(min_length=1)
    status: Literal["Confirmed"] = "Confirmed"
    evidence: str = Field(min_length=1)
    explanation: str = Field(min_length=1)


class UnclearRequirement(BaseModel):
    model_config = ConfigDict(extra="forbid")

    requirement: str = Field(min_length=1)
    status: Literal["Unclear"] = "Unclear"
    evidence: str = Field(min_length=1)
    explanation: str = Field(min_length=1)


class MissingItem(BaseModel):
    model_config = ConfigDict(extra="forbid")

    field: str = Field(min_length=1)
    status: Literal["Missing"] = "Missing"
    evidence: None = None
    reason: str = Field(min_length=1)


class VagueTerm(BaseModel):
    model_config = ConfigDict(extra="forbid")

    term: str = Field(min_length=1)
    evidence: str = Field(min_length=1)
    explanation: str = Field(min_length=1)


class Responsibilities(BaseModel):
    model_config = ConfigDict(extra="forbid")

    client: list[str]
    freelancer: list[str]


class GeneratedBrief(BaseModel):
    model_config = ConfigDict(extra="forbid")

    project_title: str = Field(min_length=1)
    project_overview: str = Field(min_length=1)
    confirmed_scope: list[str]
    project_constraints: list[str]
    responsibilities: Responsibilities
    timeline: str = Field(min_length=1)
    definition_of_done: list[str]


class ChecklistItem(BaseModel):
    model_config = ConfigDict(extra="forbid")

    item: str = Field(min_length=1)
    status: Literal["Confirmed"] = "Confirmed"
    completed: bool = False


class ClientQuestion(BaseModel):
    model_config = ConfigDict(extra="forbid")

    question: str = Field(min_length=1)
    reason: str = Field(min_length=1)
    priority: Priority
    related_field: str = Field(min_length=1)


class AnalysisResponse(BaseModel):
    model_config = ConfigDict(extra="forbid")

    original_request: str
    summary: str = Field(min_length=1)
    confirmed_requirements: list[ConfirmedRequirement]
    unclear_requirements: list[UnclearRequirement]
    missing_information: list[MissingItem]
    vague_terms: list[VagueTerm]
    generated_brief: GeneratedBrief
    deliverables_checklist: list[ChecklistItem]
    client_questions: list[ClientQuestion]
