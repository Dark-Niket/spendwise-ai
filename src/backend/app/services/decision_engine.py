"""Deterministic Decision Engine: combines Influencer Intel, Trend Scout,
and Campaign Auditor into a constrained INR budget allocation plan.
"""
from __future__ import annotations

import math
import uuid
from typing import Any

import numpy as np
import pandas as pd

from app.agents.campaign_auditor import audit_creator_row
from app.agents.influencer_intel import InfluencerIntelService
from app.agents.trend_scout import TrendScoutService
from app.core.config import TARGET_LABEL
from app.schemas.campaign import (
    AgentSummary,
    AgentSummaryItem,
    BudgetSummary,
    CampaignConstraints,
    CreatorRecommendation,
    DecisionExplanation,
    MostFollowedBaseline,
    PlanComparison,
    PlanRequest,
    PlanResponse,
    PredictedViewsRange,
    RevisionDetails,
)
from app.services.brief_parser import parse_brief, parse_revision_budget

UTILITY_WEIGHTS = {
    "model_outcome": 0.45,
    "suitability": 0.30,
    "trend_momentum": 0.15,
    "audit_and_confidence": 0.10,
}

DATA_NOTICES = [
    "Historical dataset outcomes are crawl-time snapshots (59-1,055 days post-upload), not verified 30-day views.",
    "Creator fees are simulated from historical channel scale (fee_status: simulated).",
    "Audience demographics and brand conversions are not present in the supplied dataset.",
]


def simulate_fee_per_post_inr(channel_subs: float) -> int:
    """Deterministic simulated fee in INR (rounded to nearest ₹5,000)."""
    subs = max(1_000.0, float(channel_subs or 10_000.0))
    raw = 15_000.0 + 35_000.0 * math.log10(subs / 1_000.0)
    clamped = max(25_000.0, min(350_000.0, raw))
    return int(round(clamped / 5_000.0) * 5_000)


def _keyword_overlap_score(brief_lower: str, row: pd.Series) -> float:
    tokens = {t for t in brief_lower.replace(";", " ").replace(",", " ").split() if len(t) >= 4}
    if not tokens:
        return 0.5
    haystack = f"{row.get('recent_titles', '')} {row.get('recent_tags', '')} {row.get('category', '')}".lower()
    hits = sum(1 for t in tokens if t in haystack)
    return min(1.0, hits / max(3, min(len(tokens), 8)))


def build_campaign_plan(
    req: PlanRequest,
    intel: InfluencerIntelService,
    trend_scout: TrendScoutService,
    campaign_id: str | None = None,
) -> PlanResponse:
    brief_summary, inferred_cats = parse_brief(req.brief, req.constraints.preferred_categories)
    preferred_set = {c.lower() for c in (req.constraints.preferred_categories or inferred_cats)}
    excluded_set = {c.lower() for c in req.constraints.excluded_categories}

    catalog = intel.catalog.copy()
    if excluded_set:
        catalog = catalog[~catalog["category"].str.lower().isin(excluded_set)].copy()

    if catalog.empty:
        raise ValueError("No eligible creators remain after applying excluded_categories.")

    # Pre-filter candidate pool to top 60 by category match + recent views for fast deterministic scoring
    brief_lower = req.brief.lower()
    catalog["cat_match"] = catalog["category"].str.lower().isin(preferred_set).astype(float)
    catalog["kw_score"] = catalog.apply(lambda r: _keyword_overlap_score(brief_lower, r), axis=1)
    catalog["pre_score"] = catalog["cat_match"] * 2.0 + catalog["kw_score"] + 0.1 * catalog["lv_median"].fillna(8.0)
    pool = catalog.sort_values("pre_score", ascending=False).head(60).copy()

    # 1. Influencer Intel batch prediction
    preds = intel.predict_batch(
        pool,
        title_override=f"{brief_summary.product} {brief_summary.audience}",
        tags_override=" ".join(inferred_cats),
    )
    pred_df = pd.DataFrame(preds)
    pool = pool.reset_index(drop=True)
    pool["pred_log"] = pred_df["pred_log"]
    pool["pred_low"] = pred_df["low"]
    pool["pred_point"] = pred_df["point"]
    pool["pred_high"] = pred_df["high"]
    pool["confidence"] = pred_df["confidence"]

    # Normalize pred_log to [0, 1]
    p_min, p_max = float(pool["pred_log"].min()), float(pool["pred_log"].max())
    denom = max(1e-6, p_max - p_min)
    pool["norm_outcome"] = (pool["pred_log"] - p_min) / denom

    # 2. Trend Scout per category
    cat_trends: dict[str, Any] = {}
    for cat in pool["category"].unique():
        cat_trends[cat] = trend_scout.analyze(topic=brief_summary.product, category=str(cat))

    # 3. Audit & Utility scoring
    rows_scored: list[dict[str, Any]] = []
    for _, r in pool.iterrows():
        cat = str(r["category"])
        t_resp = cat_trends[cat]
        trend_num = 0.5 + 0.5 * max(-1.0, min(1.0, t_resp.momentum_score * 2.0))

        suitability = round(
            min(1.0, max(0.15, 0.55 * float(r["cat_match"]) + 0.35 * float(r["kw_score"]) + 0.10)),
            2,
        )
        audit_obj, _, _ = audit_creator_row(
            r,
            brief=req.brief,
            preferred_categories=list(preferred_set),
            excluded_categories=list(excluded_set),
        )
        conf_score = {"high": 1.0, "medium": 0.7, "low": 0.4}.get(str(r["confidence"]), 0.5)
        risk_penalty = {"low": 0.0, "review": 0.15, "high-review": 0.45}.get(audit_obj.risk_level, 0.2)
        audit_conf_score = max(0.0, conf_score - risk_penalty)

        utility = (
            UTILITY_WEIGHTS["model_outcome"] * float(r["norm_outcome"])
            + UTILITY_WEIGHTS["suitability"] * suitability
            + UTILITY_WEIGHTS["trend_momentum"] * trend_num
            + UTILITY_WEIGHTS["audit_and_confidence"] * audit_conf_score
        )
        fee = simulate_fee_per_post_inr(float(r.get("channel_subs", 10_000)))
        rows_scored.append(
            {
                "row": r,
                "utility": utility,
                "suitability": suitability,
                "trend_signal": t_resp.momentum_signal,
                "audit": audit_obj,
                "fee": fee,
            }
        )

    rows_scored.sort(key=lambda x: x["utility"], reverse=True)

    # 4. Deterministic constrained budget allocation
    budget_inr = int(req.budget_inr)
    max_share_inr = max(1, int(math.floor(budget_inr * req.constraints.max_creator_share)))
    selected: list[dict[str, Any]] = []
    spent = 0

    for item in rows_scored:
        if len(selected) >= req.constraints.max_creators:
            break
        fee = item["fee"]
        if fee <= max_share_inr and (spent + fee) <= budget_inr:
            selected.append({**item, "deliverables": 1, "allocation_inr": fee})
            spent += fee

    # Fallback if min_creators not met due to tight max_share_inr
    if len(selected) < req.constraints.min_creators:
        already = {s["row"]["masked_creator_id"] for s in selected}
        for item in sorted(rows_scored, key=lambda x: x["fee"]):
            if len(selected) >= req.constraints.min_creators:
                break
            mid = item["row"]["masked_creator_id"]
            if mid not in already and (spent + item["fee"]) <= budget_inr:
                selected.append({**item, "deliverables": 1, "allocation_inr": item["fee"]})
                spent += item["fee"]
                already.add(mid)

    if not selected:
        raise ValueError(
            f"Budget ₹{budget_inr:,} is below the minimum simulated creator fee (₹{min(x['fee'] for x in rows_scored):,})."
        )

    # Allocate extra deliverables greedily by expected views per INR while respecting max_creator_share
    made_progress = True
    while made_progress:
        made_progress = False
        # Sort by predicted views per INR descending
        for s in sorted(selected, key=lambda x: x["row"]["pred_point"] / max(1, x["fee"]), reverse=True):
            fee = s["fee"]
            if s["deliverables"] >= 4:
                continue
            if (s["allocation_inr"] + fee) <= max_share_inr and (spent + fee) <= budget_inr:
                s["deliverables"] += 1
                s["allocation_inr"] += fee
                spent += fee
                made_progress = True
                break

    # Build CreatorRecommendation list
    recommendations: list[CreatorRecommendation] = []
    top_point = max(int(s["row"]["pred_point"]) for s in selected)
    for s in selected:
        r = s["row"]
        d = s["deliverables"]
        mid = str(r["masked_creator_id"])
        why = [
            f"Predicted {int(r['pred_point']):,} views/post ({r['confidence']} confidence) from point-in-time history",
            f"Category '{r['category']}' suitability score {s['suitability']:.2f} with '{s['trend_signal']}' trend signal",
        ]
        tradeoffs: list[str] = []
        if s["audit"].risk_level != "low":
            tradeoffs.append(f"Auditor flagged '{s['audit'].risk_level}': {s['audit'].reasons[0]}")
        if int(r["pred_high"]) - int(r["pred_low"]) > top_point * 1.5:
            tradeoffs.append("Wider calibrated prediction interval than top-confidence peers")
        if not tradeoffs:
            tradeoffs.append("Simulated fee tier limits deliverable count under concentration cap")

        recommendations.append(
            CreatorRecommendation(
                creator_ref=mid,
                masked_creator_id=mid,
                category=str(r["category"]),
                allocation_inr=int(s["allocation_inr"]),
                assumed_fee_per_post_inr=int(s["fee"]),
                deliverables=int(d),
                predicted_views=PredictedViewsRange(
                    low=int(r["pred_low"]) * d,
                    point=int(r["pred_point"]) * d,
                    high=int(r["pred_high"]) * d,
                    target_label=TARGET_LABEL,
                ),
                confidence=str(r["confidence"]),
                suitability_score=float(s["suitability"]),
                trend_signal=str(s["trend_signal"]),
                audit=s["audit"],
                why_selected=why,
                tradeoffs=tradeoffs,
            )
        )

    # 5. Most-followed baseline comparison (same budget & simulated fee rules)
    mf_sorted = sorted(rows_scored, key=lambda x: float(x["row"].get("channel_subs", 0.0)), reverse=True)
    mf_spent = 0
    mf_outcome = 0
    mf_count = 0
    for item in mf_sorted:
        if mf_count >= req.constraints.max_creators:
            break
        fee = item["fee"]
        if fee <= max_share_inr and (mf_spent + fee) <= budget_inr:
            mf_spent += fee
            mf_outcome += int(item["row"]["pred_point"])
            mf_count += 1

    # 6. Summaries & Explanations
    total_point_views = sum(rec.predicted_views.point for rec in recommendations)
    review_count = sum(1 for rec in recommendations if rec.audit.risk_level != "low")

    agent_summary = AgentSummary(
        trend_scout=AgentSummaryItem(
            status="complete",
            summary=f"Analyzed historical category momentum for {', '.join(sorted({r.category for r in recommendations}))}.",
        ),
        influencer_intel=AgentSummaryItem(
            status="complete",
            summary=(
                f"Scored {len(pool)} eligible creators using trained {intel.metadata.get('model_name')} "
                f"(80% calibrated interval); total expected proxy views: {total_point_views:,}."
            ),
        ),
        campaign_auditor=AgentSummaryItem(
            status="complete",
            summary=f"Audited {len(recommendations)} selected creators ({review_count} flagged for review, {len(recommendations) - review_count} low-risk).",
        ),
    )

    decision_explanation = DecisionExplanation(
        why_this_plan=[
            f"Allocated ₹{spent:,} of ₹{budget_inr:,} across {len(recommendations)} creators within {req.constraints.max_creator_share:.0%} max creator share.",
            f"Weighted utility (45% trained model outcome, 30% brief suitability, 15% trend momentum, 10% audit/confidence) favors expected views per INR over raw follower count.",
        ],
        what_was_given_up=[
            f"Skipped higher-fee mega-creators that would exceed the {req.constraints.max_creator_share:.0%} concentration cap or reduce creator diversification.",
            f"Remaining unallocated buffer of ₹{budget_inr - spent:,} kept rather than violating per-creator fee/share bounds.",
        ],
        what_could_prove_it_wrong=[
            "Observed historical views are crawl-time snapshots (59–1,055 days post-upload), not 30-day campaign views.",
            "Creator fees are simulated; actual negotiated creator rates may shift cost-per-view rankings.",
        ],
    )

    return PlanResponse(
        campaign_id=campaign_id or str(uuid.uuid4()),
        brief_summary=brief_summary,
        budget=BudgetSummary(
            requested_inr=budget_inr,
            allocated_inr=spent,
            remaining_inr=budget_inr - spent,
            currency="INR",
            fee_status="simulated",
        ),
        recommendations=recommendations,
        agent_summary=agent_summary,
        decision_explanation=decision_explanation,
        comparison=PlanComparison(
            most_followed_baseline=MostFollowedBaseline(
                allocated_inr=mf_spent,
                predicted_outcome=mf_outcome,
                fee_status="simulated",
            )
        ),
        data_notice=DATA_NOTICES,
        revision=None,
    )


def revise_campaign_plan(
    previous_plan: PlanResponse,
    instruction: str,
    intel: InfluencerIntelService,
    trend_scout: TrendScoutService,
) -> PlanResponse:
    prev_budget = previous_plan.budget.requested_inr
    new_budget = parse_revision_budget(instruction, prev_budget) or prev_budget

    # Reconstruct PlanRequest preserving brief & inferred categories
    req = PlanRequest(
        brief=(
            f"Promote {previous_plan.brief_summary.product} for {previous_plan.brief_summary.audience}; "
            f"objectives: {', '.join(previous_plan.brief_summary.objectives)}."
        ),
        budget_inr=new_budget,
        constraints=CampaignConstraints(),
        revision_instruction=instruction,
    )
    updated = build_campaign_plan(
        req=req,
        intel=intel,
        trend_scout=trend_scout,
        campaign_id=previous_plan.campaign_id,
    )

    prev_ids = [r.masked_creator_id for r in previous_plan.recommendations]
    new_ids = [r.masked_creator_id for r in updated.recommendations]
    changes = [
        f"Budget updated from ₹{prev_budget:,} to ₹{new_budget:,}.",
        f"Allocated spend changed from ₹{previous_plan.budget.allocated_inr:,} to ₹{updated.budget.allocated_inr:,}.",
        f"Selected creators changed from {len(prev_ids)} to {len(new_ids)}.",
    ]
    updated.revision = RevisionDetails(
        previous_budget_inr=prev_budget,
        new_budget_inr=new_budget,
        changes=changes,
    )
    return updated
