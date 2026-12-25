from __future__ import annotations

from typing import Literal, Optional
from pydantic import BaseModel, Field, field_validator


class CampaignConstraints(BaseModel):
    max_creator_share: float = Field(default=0.35, gt=0.0, le=1.0)
    min_creators: int = Field(default=3, ge=1, le=20)
    max_creators: int = Field(default=8, ge=1, le=30)
    excluded_categories: list[str] = Field(default_factory=list)
    preferred_categories: list[str] = Field(default_factory=list)

    @field_validator("max_creators")
    @classmethod
    def check_min_max_creators(cls, v: int, info) -> int:
        min_c = info.data.get("min_creators", 1)
        if v < min_c:
            raise ValueError("max_creators must be >= min_creators")
        return v


class PlanRequest(BaseModel):
    brief: str = Field(..., min_length=5, max_length=4000)
    budget_inr: int = Field(..., gt=0, description="Positive finite integer INR budget")
    constraints: CampaignConstraints = Field(default_factory=CampaignConstraints)
    revision_instruction: Optional[str] = None


class ReviseRequest(BaseModel):
    instruction: str = Field(..., min_length=3, max_length=2000)


class BriefSummary(BaseModel):
    product: str
    audience: str
    objectives: list[str]
    assumptions: list[str]


class BudgetSummary(BaseModel):
    requested_inr: int
    allocated_inr: int
    remaining_inr: int
    currency: Literal["INR"] = "INR"
    fee_status: Literal["simulated", "measured", "unknown", "not_available"] = "simulated"


class PredictedViewsRange(BaseModel):
    low: int = Field(ge=0)
    point: int = Field(ge=0)
    high: int = Field(ge=0)
    target_label: str = "historical crawl-snapshot view proxy"


class CreatorAudit(BaseModel):
    risk_level: Literal["low", "review", "high-review"]
    reasons: list[str]


class CreatorRecommendation(BaseModel):
    creator_ref: str
    masked_creator_id: str
    category: str
    allocation_inr: int = Field(ge=0)
    assumed_fee_per_post_inr: int = Field(gt=0)
    deliverables: int = Field(ge=1)
    predicted_views: PredictedViewsRange
    confidence: Literal["low", "medium", "high"]
    suitability_score: float = Field(ge=0.0, le=1.0)
    trend_signal: str
    audit: CreatorAudit
    why_selected: list[str]
    tradeoffs: list[str]


class AgentSummaryItem(BaseModel):
    status: str
    summary: str


class AgentSummary(BaseModel):
    trend_scout: AgentSummaryItem
    influencer_intel: AgentSummaryItem
    campaign_auditor: AgentSummaryItem


class DecisionExplanation(BaseModel):
    why_this_plan: list[str]
    what_was_given_up: list[str]
    what_could_prove_it_wrong: list[str]


class MostFollowedBaseline(BaseModel):
    allocated_inr: int
    predicted_outcome: Optional[int] = None
    fee_status: Literal["simulated", "measured", "unknown", "not_available"] = "simulated"


class PlanComparison(BaseModel):
    most_followed_baseline: MostFollowedBaseline


class RevisionDetails(BaseModel):
    previous_budget_inr: int
    new_budget_inr: int
    changes: list[str]


class PlanResponse(BaseModel):
    campaign_id: str
    brief_summary: BriefSummary
    budget: BudgetSummary
    recommendations: list[CreatorRecommendation]
    agent_summary: AgentSummary
    decision_explanation: DecisionExplanation
    comparison: PlanComparison
    data_notice: list[str]
    revision: Optional[RevisionDetails] = None


class HealthResponse(BaseModel):
    status: str = "ok"
    service: str = "spendwise-ai-backend"
    version: str = "0.1.0"


class InfluencerIntelRequest(BaseModel):
    masked_creator_id: Optional[str] = None
    category: str
    title: str = ""
    tags: str = ""
    duration_sec: int = Field(default=300, ge=0)


class InfluencerIntelResponse(BaseModel):
    masked_creator_id: str
    predicted_views: PredictedViewsRange
    confidence: Literal["low", "medium", "high"]
    sample_size: int
    caveats: list[str]


class TrendScoutRequest(BaseModel):
    topic: Optional[str] = None
    category: Optional[str] = None
    window_weeks: int = Field(default=12, ge=2, le=104)


class TrendScoutResponse(BaseModel):
    topic: str
    momentum_signal: str
    momentum_score: float
    sample_size: int
    time_window: str
    confidence: Literal["low", "medium", "high"]
    evidence_available: bool
    notes: list[str]


class CampaignAuditorRequest(BaseModel):
    masked_creator_id: str
    brief: str = ""
    preferred_categories: list[str] = Field(default_factory=list)
    excluded_categories: list[str] = Field(default_factory=list)


class CampaignAuditorResponse(BaseModel):
    masked_creator_id: str
    risk_level: Literal["low", "review", "high-review"]
    reasons: list[str]
    evidence: list[str]
    limitations: list[str]
