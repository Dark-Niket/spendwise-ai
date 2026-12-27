from __future__ import annotations

import os
os.environ.setdefault("LOKY_MAX_CPU_COUNT", "4")

import json
from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from app.agents.campaign_auditor import audit_creator_endpoint
from app.agents.influencer_intel import get_influencer_intel_service
from app.agents.trend_scout import get_trend_scout_service
from app.core.config import CORS_ORIGINS, DATA_PROCESSED_DIR
from app.schemas.campaign import (
    CampaignAuditorRequest,
    CampaignAuditorResponse,
    HealthResponse,
    InfluencerIntelRequest,
    InfluencerIntelResponse,
    PlanRequest,
    PlanResponse,
    ReviseRequest,
    TrendScoutRequest,
    TrendScoutResponse,
)
from app.services.decision_engine import build_campaign_plan, revise_campaign_plan

CAMPAIGN_STORE: dict[str, PlanResponse] = {}
CAMPAIGNS_FILE = (
    Path("/tmp/spendwise_campaigns.json")
    if os.environ.get("VERCEL")
    else DATA_PROCESSED_DIR / "campaigns.json"
)


def _persist_campaigns() -> None:
    try:
        CAMPAIGNS_FILE.parent.mkdir(parents=True, exist_ok=True)
        payload = {cid: plan.model_dump() for cid, plan in CAMPAIGN_STORE.items()}
        CAMPAIGNS_FILE.write_text(json.dumps(payload, indent=2), encoding="utf-8")
    except OSError:
        pass


def _load_campaigns() -> None:
    if not CAMPAIGNS_FILE.exists():
        return
    try:
        raw = json.loads(CAMPAIGNS_FILE.read_text(encoding="utf-8"))
        for cid, data in raw.items():
            CAMPAIGN_STORE[cid] = PlanResponse(**data)
    except Exception:
        pass


def create_app() -> FastAPI:
    app = FastAPI(
        title="SpendWise AI Backend",
        version="0.1.0",
        description="Influencer campaign planning, point-in-time ML predictions, and deterministic budget allocation.",
    )

    app.add_middleware(
        CORSMiddleware,
        allow_origins=CORS_ORIGINS,
        allow_origin_regex=r"^https?://(localhost|127\.0\.0\.1)(:\d+)?$|^https://[a-zA-Z0-9-]+\.vercel\.app$",
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    _load_campaigns()

    @app.get("/health", response_model=HealthResponse)
    def health() -> HealthResponse:
        return HealthResponse(status="ok")

    @app.get("/api/v1/model/info")
    def model_info() -> dict:
        intel = get_influencer_intel_service()
        meta = dict(intel.metadata)
        test_m = meta.get("test_metrics", {}).get(meta.get("model_name", ""), {})
        return {
            **meta,
            "metrics": test_m,
            "provenance": "Trained offline on chronological split of supplied posts.csv.gz & timeseries.csv.gz; no crawl_date/likes leakage.",
        }

    @app.post("/api/v1/agents/influencer-intel/predict", response_model=InfluencerIntelResponse)
    def predict_influencer_intel(req: InfluencerIntelRequest) -> InfluencerIntelResponse:
        intel = get_influencer_intel_service()
        return intel.predict_single(
            masked_creator_id=req.masked_creator_id,
            category=req.category,
            title=req.title,
            tags=req.tags,
            duration_sec=req.duration_sec,
        )

    @app.post("/api/v1/agents/trend-scout/analyze", response_model=TrendScoutResponse)
    def analyze_trends(req: TrendScoutRequest) -> TrendScoutResponse:
        scout = get_trend_scout_service()
        return scout.analyze(
            topic=req.topic,
            category=req.category,
            window_weeks=req.window_weeks,
        )

    @app.post("/api/v1/agents/campaign-auditor/audit", response_model=CampaignAuditorResponse)
    def audit_campaign_creator(req: CampaignAuditorRequest) -> CampaignAuditorResponse:
        intel = get_influencer_intel_service()
        return audit_creator_endpoint(
            catalog_by_masked=intel.catalog_by_masked,
            masked_creator_id=req.masked_creator_id,
            brief=req.brief,
            preferred_categories=req.preferred_categories,
            excluded_categories=req.excluded_categories,
        )

    @app.post("/api/v1/campaigns/plan", response_model=PlanResponse)
    def create_campaign_plan(req: PlanRequest) -> PlanResponse:
        intel = get_influencer_intel_service()
        scout = get_trend_scout_service()
        try:
            plan = build_campaign_plan(req=req, intel=intel, trend_scout=scout)
        except ValueError as exc:
            raise HTTPException(status_code=422, detail=str(exc)) from exc
        CAMPAIGN_STORE[plan.campaign_id] = plan
        _persist_campaigns()
        return plan

    @app.post("/api/v1/campaigns/{campaign_id}/revise", response_model=PlanResponse)
    def revise_campaign(campaign_id: str, req: ReviseRequest) -> PlanResponse:
        existing = CAMPAIGN_STORE.get(campaign_id)
        if not existing:
            raise HTTPException(status_code=404, detail=f"Campaign '{campaign_id}' not found.")
        intel = get_influencer_intel_service()
        scout = get_trend_scout_service()
        try:
            updated = revise_campaign_plan(
                previous_plan=existing,
                instruction=req.instruction,
                intel=intel,
                trend_scout=scout,
            )
        except ValueError as exc:
            raise HTTPException(status_code=422, detail=str(exc)) from exc
        CAMPAIGN_STORE[campaign_id] = updated
        _persist_campaigns()
        return updated

    @app.get("/api/v1/campaigns/{campaign_id}", response_model=PlanResponse)
    def get_campaign(campaign_id: str) -> PlanResponse:
        existing = CAMPAIGN_STORE.get(campaign_id)
        if not existing:
            raise HTTPException(status_code=404, detail=f"Campaign '{campaign_id}' not found.")
        return existing

    frontend_dist = Path(__file__).resolve().parents[2] / "frontend" / "dist"
    if frontend_dist.is_dir():
        assets_dir = frontend_dist / "assets"
        if assets_dir.is_dir():
            app.mount("/assets", StaticFiles(directory=str(assets_dir)), name="assets")

        @app.get("/{full_path:path}", include_in_schema=False)
        def serve_spa(full_path: str) -> FileResponse:
            if full_path.startswith("api/") or full_path == "health":
                raise HTTPException(status_code=404, detail="Not Found")
            candidate = frontend_dist / full_path
            if full_path and candidate.is_file():
                return FileResponse(candidate)
            return FileResponse(frontend_dist / "index.html")

    return app


app = create_app()
