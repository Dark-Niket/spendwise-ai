"""Deterministic brief & revision instruction parser (works without LLM API keys)."""
from __future__ import annotations

import re

from app.schemas.campaign import BriefSummary

KNOWN_CATEGORIES = [
    "Howto & Style",
    "Education",
    "Entertainment",
    "Gaming",
    "Science & Technology",
    "Music",
    "Sports",
    "People & Blogs",
    "Comedy",
    "Film & Animation",
    "Autos & Vehicles",
    "Pets & Animals",
    "Travel & Events",
    "News & Politics",
    "Nonprofits & Activism",
]

CATEGORY_KEYWORDS: dict[str, list[str]] = {
    "Howto & Style": ["sunscreen", "skincare", "beauty", "makeup", "style", "fashion", "routine", "howto", "diy"],
    "Education": ["study", "college", "student", "exam", "course", "learn", "education", "tutorial", "career"],
    "Science & Technology": ["tech", "app", "gadget", "software", "ai", "phone", "laptop", "science", "coding"],
    "Gaming": ["game", "gaming", "esports", "stream", "console", "pc"],
    "Sports": ["fitness", "gym", "workout", "sport", "protein", "running", "cricket", "football"],
    "Entertainment": ["movie", "show", "entertainment", "pop", "celebrity"],
    "People & Blogs": ["lifestyle", "vlog", "daily", "college", "student"],
    "Travel & Events": ["travel", "trip", "hotel", "flight", "vacation"],
    "Comedy": ["comedy", "meme", "funny", "sketch"],
    "Music": ["music", "song", "audio", "headphone"],
}


def parse_brief(brief: str, preferred_categories: list[str] | None = None) -> tuple[BriefSummary, list[str]]:
    text = brief.strip()
    lower = text.lower()

    # Extract product phrase heuristically
    product = "campaign product"
    m_launch = re.search(r"(?:launch(?:ing)?|promot(?:e|ing)|market(?:ing)?)\s+(?:a|an|our|the)?\s*([a-z0-9\s\-]{2,35}?)(?:\s+(?:for|to|with|targeting|;|\.|,)|$)", lower)
    if m_launch:
        product = m_launch.group(1).strip()

    # Extract audience phrase
    audience = "general online audience"
    m_aud = re.search(r"(?:for|targeting)\s+([a-z0-9\s\-]{2,35}?)(?:\s*(?:;|with|prioritiz|,|\.)|$)", lower)
    if m_aud:
        audience = m_aud.group(1).strip()

    objectives: list[str] = []
    for kw, label in [
        ("reach", "reach"),
        ("awareness", "awareness"),
        ("engagement", "engagement"),
        ("conversion", "conversions"),
        ("install", "installs"),
        ("trust", "credibility"),
    ]:
        if kw in lower and label not in objectives:
            objectives.append(label)
    if not objectives:
        objectives = ["reach", "engagement"]

    assumptions = [
        "Audience geography and age demographics are not present in the historical dataset.",
        "Creator fees are simulated from historical subscriber/view tiers (fee_status: simulated).",
    ]

    inferred_cats = list(preferred_categories or [])
    if not inferred_cats:
        for cat, kws in CATEGORY_KEYWORDS.items():
            if any(kw in lower for kw in kws):
                inferred_cats.append(cat)
    if not inferred_cats:
        inferred_cats = ["Howto & Style", "Education", "Entertainment"]

    return (
        BriefSummary(
            product=product,
            audience=audience,
            objectives=objectives,
            assumptions=assumptions,
        ),
        inferred_cats,
    )


def parse_revision_budget(instruction: str, current_budget_inr: int) -> int | None:
    """Parse INR budget revisions such as 'Cut the budget to ₹6,00,000' or '6 lakh'."""
    lower = instruction.lower().replace(",", "").replace("₹", "").replace("rs.", "").replace("rs", "")

    m_lakh = re.search(r"(\d+(?:\.\d+)?)\s*(?:lakh|lac|l)\b", lower)
    if m_lakh:
        return max(1000, int(round(float(m_lakh.group(1)) * 100_000)))

    m_k = re.search(r"(\d+(?:\.\d+)?)\s*k\b", lower)
    if m_k:
        return max(1000, int(round(float(m_k.group(1)) * 1_000)))

    m_num = re.search(r"\b(\d{4,9})\b", lower)
    if m_num:
        return max(1000, int(m_num.group(1)))

    if "cut" in lower or "reduce" in lower or "halve" in lower:
        return max(1000, int(round(current_budget_inr * 0.6)))
    if "increase" in lower or "double" in lower:
        return int(round(current_budget_inr * 1.5))
    return None
