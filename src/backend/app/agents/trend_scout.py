"""Trend Scout Agent: aggregates historical category & topic activity over time.

Uses smoothed recent-vs-prior window momentum and reports sample size, window,
and confidence. Never makes causal viral claims.
"""
from __future__ import annotations

from functools import lru_cache
from typing import Any

import joblib

from app.core.config import MODELS_DIR
from app.schemas.campaign import TrendScoutResponse


class TrendScoutService:
    def __init__(self, trend_stats: dict[str, Any] | None = None) -> None:
        self.stats = trend_stats or {}
        self.categories: dict[str, dict[str, Any]] = self.stats.get("categories", {})
        self.tags: dict[str, dict[str, Any]] = self.stats.get("tags", {})
        self.window_desc: str = self.stats.get("window_desc", "Recent 12w vs prior 12w")

    @classmethod
    def from_disk(cls) -> "TrendScoutService":
        path = MODELS_DIR / "trend_stats.joblib"
        if path.exists():
            return cls(joblib.load(path))
        return cls({})

    def analyze(
        self,
        topic: str | None = None,
        category: str | None = None,
        window_weeks: int = 12,
    ) -> TrendScoutResponse:
        query_cat = (category or "").strip()
        query_topic = (topic or "").strip().lower()

        # 1. Try tag/topic match if provided
        if query_topic and query_topic in self.tags:
            entry = self.tags[query_topic]
            return self._format_response(
                label=query_topic,
                entry=entry,
                window_weeks=window_weeks,
            )

        # 2. Try category match
        if query_cat and query_cat in self.categories:
            entry = self.categories[query_cat]
            return self._format_response(
                label=query_cat,
                entry=entry,
                window_weeks=window_weeks,
            )

        # 3. Try substring match across tags
        if query_topic:
            for tag_key, entry in self.tags.items():
                if query_topic in tag_key or tag_key in query_topic:
                    return self._format_response(
                        label=f"{query_topic} (matched '{tag_key}')",
                        entry=entry,
                        window_weeks=window_weeks,
                    )

        return TrendScoutResponse(
            topic=query_topic or query_cat or "unspecified",
            momentum_signal="insufficient_evidence",
            momentum_score=0.0,
            sample_size=0,
            time_window=f"Last {window_weeks} weeks vs prior {window_weeks} weeks",
            confidence="low",
            evidence_available=False,
            notes=[
                "Niche-specific historical evidence is unavailable for this exact topic.",
                "Falling back to broad category/creator baseline signals.",
            ],
        )

    def _format_response(
        self,
        label: str,
        entry: dict[str, Any],
        window_weeks: int,
    ) -> TrendScoutResponse:
        sample_size = int(entry.get("sample_size", 0))
        momentum = float(entry.get("momentum_score", 0.0))

        if sample_size < 15:
            signal = "insufficient_evidence"
            conf = "low"
        elif momentum >= 0.08:
            signal = "positive"
            conf = "high" if sample_size >= 100 else "medium"
        elif momentum <= -0.08:
            signal = "cooling"
            conf = "high" if sample_size >= 100 else "medium"
        else:
            signal = "steady"
            conf = "high" if sample_size >= 100 else "medium"

        return TrendScoutResponse(
            topic=label,
            momentum_signal=signal,
            momentum_score=round(momentum, 4),
            sample_size=sample_size,
            time_window=self.window_desc or f"Recent {window_weeks}w vs prior {window_weeks}w",
            confidence=conf,
            evidence_available=sample_size >= 15,
            notes=[
                f"Historical momentum signal based on {sample_size:,} historical posts.",
                "Reflects observed historical upload/view activity, not guaranteed future virality.",
            ],
        )


@lru_cache(maxsize=1)
def get_trend_scout_service() -> TrendScoutService:
    return TrendScoutService.from_disk()
