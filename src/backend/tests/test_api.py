"""API and decision engine tests matching docs/API_CONTRACT.md."""
from __future__ import annotations

import sys
from pathlib import Path

from fastapi.testclient import TestClient

BACKEND_DIR = Path(__file__).resolve().parents[1]
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from app.core.config import MODELS_DIR
from app.main import app

client = TestClient(app)


def test_health():
    res = client.get("/health")
    assert res.status_code == 200
    assert res.json()["status"] == "ok"


def test_model_info_and_agents_and_plan_lifecycle():
    if not (MODELS_DIR / "influencer_intel.joblib").exists():
        # Skip integration assertions if model artifact hasn't been trained yet
        return

    info = client.get("/api/v1/model/info")
    assert info.status_code == 200
    info_json = info.json()
    assert info_json["target"] == "log1p(views)"
    assert "calibration" in info_json

    pred = client.post(
        "/api/v1/agents/influencer-intel/predict",
        json={"category": "Howto & Style", "title": "Sunscreen routine", "tags": "skincare", "duration_sec": 300},
    )
    assert pred.status_code == 200
    p_json = pred.json()
    assert p_json["predicted_views"]["low"] <= p_json["predicted_views"]["point"] <= p_json["predicted_views"]["high"]
    assert p_json["predicted_views"]["target_label"] == "historical crawl-snapshot view proxy"
    assert p_json["confidence"] in {"low", "medium", "high"}

    trend = client.post(
        "/api/v1/agents/trend-scout/analyze",
        json={"category": "Howto & Style", "topic": "skincare"},
    )
    assert trend.status_code == 200
    assert "momentum_signal" in trend.json()

    plan_res = client.post(
        "/api/v1/campaigns/plan",
        json={
            "brief": "Launching sunscreen for college students; prioritize reach and engagement.",
            "budget_inr": 1000000,
            "constraints": {
                "max_creator_share": 0.35,
                "min_creators": 3,
                "max_creators": 8,
                "excluded_categories": [],
                "preferred_categories": ["Howto & Style", "Education"],
            },
        },
    )
    assert plan_res.status_code == 200
    plan = plan_res.json()
    assert plan["budget"]["requested_inr"] == 1000000
    assert plan["budget"]["allocated_inr"] <= 1000000
    assert plan["budget"]["fee_status"] == "simulated"
    assert len(plan["recommendations"]) >= 3
    for rec in plan["recommendations"]:
        assert rec["masked_creator_id"].startswith("Creator-")
        assert rec["predicted_views"]["target_label"] == "historical crawl-snapshot view proxy"
        assert "fraud" not in " ".join(rec["audit"]["reasons"]).lower()

    cid = plan["campaign_id"]
    get_res = client.get(f"/api/v1/campaigns/{cid}")
    assert get_res.status_code == 200

    rev_res = client.post(
        f"/api/v1/campaigns/{cid}/revise",
        json={"instruction": "Cut the budget to ₹6,00,000 and explain what changed."},
    )
    assert rev_res.status_code == 200
    rev = rev_res.json()
    assert rev["budget"]["requested_inr"] == 600000
    assert rev["budget"]["allocated_inr"] <= 600000
    assert rev["revision"]["previous_budget_inr"] == 1000000
    assert rev["revision"]["new_budget_inr"] == 600000


def test_invalid_budget_rejected():
    res = client.post(
        "/api/v1/campaigns/plan",
        json={"brief": "Test campaign brief", "budget_inr": -500},
    )
    assert res.status_code == 422
