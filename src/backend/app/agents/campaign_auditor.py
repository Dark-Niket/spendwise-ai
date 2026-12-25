"""Campaign Auditor Agent: robust anomaly, sample-size, and suitability checks.

Never uses accusatory labels ('fake', 'fraudulent'). Reports interpretable
evidence and limitations.
"""
from __future__ import annotations

from typing import Any

import pandas as pd

from app.schemas.campaign import CampaignAuditorResponse, CreatorAudit


def audit_creator_row(
    row: pd.Series | dict[str, Any],
    brief: str = "",
    preferred_categories: list[str] | None = None,
    excluded_categories: list[str] | None = None,
) -> tuple[CreatorAudit, list[str], list[str]]:
    preferred = {c.lower() for c in (preferred_categories or [])}
    excluded = {c.lower() for c in (excluded_categories or [])}

    total_posts = int(row.get("total_posts", 0) or 0)
    category = str(row.get("category", "Unknown"))
    lv_median = float(row.get("lv_median", 0.0) or 0.0)
    lv_q25 = float(row.get("lv_q25", lv_median) or lv_median)
    lv_q75 = float(row.get("lv_q75", lv_median) or lv_median)
    lv_last = float(row.get("lv_last", lv_median) or lv_median)
    tags_missing_rate = float(row.get("tags_missing_rate", 0.0) or 0.0)
    title_unique_ratio = float(row.get("title_unique_ratio", 1.0) or 1.0)

    reasons: list[str] = []
    evidence: list[str] = []
    risk_score = 0

    if category.lower() in excluded:
        reasons.append(f"Category '{category}' is in excluded categories")
        evidence.append(f"Creator primary category: {category}")
        risk_score += 2

    if total_posts < 10:
        reasons.append("Limited recent history (<10 historical posts)")
        evidence.append(f"Historical post count: {total_posts}")
        risk_score += 1

    iqr = max(0.35, lv_q75 - lv_q25)
    deviation = abs(lv_last - lv_median)
    if total_posts >= 5 and deviation > 2.5 * iqr:
        reasons.append("Unusual pattern — review recommended: latest post deviates from creator median")
        evidence.append(
            f"Latest log1p(views)={lv_last:.2f} vs historical median={lv_median:.2f} (IQR={iqr:.2f})"
        )
        risk_score += 1

    if tags_missing_rate > 0.50:
        reasons.append("High missing-tag rate in historical posts")
        evidence.append(f"Missing tags rate: {tags_missing_rate:.0%}")
        risk_score += 1

    if total_posts >= 10 and title_unique_ratio < 0.70:
        reasons.append("Repeated historical post titles — review recommended")
        evidence.append(f"Unique title ratio: {title_unique_ratio:.0%}")
        risk_score += 1

    if preferred and category.lower() not in preferred:
        evidence.append(f"Category '{category}' is outside preferred categories")

    if not reasons:
        reasons.append("Consistent historical posting and outcome distribution")
        evidence.append(f"Historical posts: {total_posts}, median log1p(views): {lv_median:.2f}")

    if risk_score >= 2:
        risk_level = "high-review"
    elif risk_score == 1:
        risk_level = "review"
    else:
        risk_level = "low"

    limitations = [
        "Historical anomaly checks detect statistical inconsistency, not manipulation or fraud.",
        "Audience demographics and brand-safety transcripts are not present in the dataset.",
    ]
    return CreatorAudit(risk_level=risk_level, reasons=reasons), evidence, limitations


def audit_creator_endpoint(
    catalog_by_masked: pd.DataFrame,
    masked_creator_id: str,
    brief: str = "",
    preferred_categories: list[str] | None = None,
    excluded_categories: list[str] | None = None,
) -> CampaignAuditorResponse:
    if masked_creator_id not in catalog_by_masked.index:
        return CampaignAuditorResponse(
            masked_creator_id=masked_creator_id,
            risk_level="review",
            reasons=["Creator not found in historical catalog — manual review recommended"],
            evidence=["No historical records matched this masked creator ID"],
            limitations=[
                "Historical anomaly checks detect statistical inconsistency, not manipulation or fraud."
            ],
        )
    row = catalog_by_masked.loc[masked_creator_id]
    audit, evidence, limitations = audit_creator_row(
        row,
        brief=brief,
        preferred_categories=preferred_categories,
        excluded_categories=excluded_categories,
    )
    return CampaignAuditorResponse(
        masked_creator_id=masked_creator_id,
        risk_level=audit.risk_level,
        reasons=audit.reasons,
        evidence=evidence,
        limitations=limitations,
    )
