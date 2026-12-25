"""Influencer Intel Agent: loads trained model + calibrated intervals for CPU-fast inference."""
from __future__ import annotations

from functools import lru_cache
from typing import Any

import joblib
import numpy as np
import pandas as pd

from app.core.config import MODELS_DIR, TARGET_LABEL
from app.data.features import CATEGORICAL_FEATURE_COLS, NUMERIC_FEATURE_COLS
from app.schemas.campaign import InfluencerIntelResponse, PredictedViewsRange


class InfluencerIntelService:
    def __init__(self, artifact: dict[str, Any], catalog: pd.DataFrame) -> None:
        self.model = artifact["model"]
        self.tfidf = artifact["tfidf"]
        self.svd = artifact["svd"]
        self.cat_enc = artifact["cat_enc"]
        self.q80_global: float = float(artifact["q80_global"])
        self.q80_by_bucket: dict[str, float] = artifact["q80_by_bucket"]
        self.metadata: dict[str, Any] = artifact["metadata"]
        self.catalog = catalog.copy()
        self.catalog_by_masked = self.catalog.set_index("masked_creator_id", drop=False)

    @classmethod
    def from_disk(cls) -> "InfluencerIntelService":
        artifact = joblib.load(MODELS_DIR / "influencer_intel.joblib")
        catalog = joblib.load(MODELS_DIR / "creator_catalog.joblib")
        return cls(artifact=artifact, catalog=catalog)

    @staticmethod
    def _bucket(prior_posts: float) -> str:
        if prior_posts < 5:
            return "sparse_0_4"
        if prior_posts < 20:
            return "moderate_5_19"
        return "established_20_plus"

    @staticmethod
    def _confidence_label(prior_posts: float, ts_missing: float) -> str:
        if prior_posts >= 20 and ts_missing == 0:
            return "high"
        if prior_posts >= 5:
            return "medium"
        return "low"

    def predict_batch(
        self,
        candidates: pd.DataFrame,
        title_override: str = "",
        tags_override: str = "",
        duration_override: int | None = None,
    ) -> list[dict[str, Any]]:
        df = candidates.copy()
        if title_override or tags_override:
            df["text_combined"] = f"{title_override} {tags_override}".strip()
        if duration_override is not None:
            df["duration_log"] = float(np.log1p(max(0, min(duration_override, 86400))))

        X_num = df[NUMERIC_FEATURE_COLS].fillna(-1.0).to_numpy(dtype=np.float32)
        X_cat = self.cat_enc.transform(df[CATEGORICAL_FEATURE_COLS].fillna("Unknown")).astype(np.float32)
        X_svd = self.svd.transform(self.tfidf.transform(df["text_combined"].fillna(""))).astype(np.float32)
        X = np.hstack([X_num, X_cat, X_svd])

        y_hat = self.model.predict(X)
        results: list[dict[str, Any]] = []
        for idx, row in enumerate(df.itertuples(index=False)):
            prior_posts = float(getattr(row, "creator_prior_post_count", 0.0))
            ts_missing = float(getattr(row, "ts_missing_join", 1.0))
            bucket = self._bucket(prior_posts)
            q80 = float(self.q80_by_bucket.get(bucket, self.q80_global))

            pred_log = float(y_hat[idx])
            low_views = max(0, int(round(np.expm1(max(0.0, pred_log - q80)))))
            point_views = max(0, int(round(np.expm1(max(0.0, pred_log)))))
            high_views = max(point_views, int(round(np.expm1(max(0.0, pred_log + q80)))))

            results.append(
                {
                    "masked_creator_id": str(getattr(row, "masked_creator_id")),
                    "pred_log": pred_log,
                    "low": low_views,
                    "point": point_views,
                    "high": high_views,
                    "confidence": self._confidence_label(prior_posts, ts_missing),
                    "sample_size": int(getattr(row, "total_posts", prior_posts + 1)),
                }
            )
        return results

    def predict_single(
        self,
        masked_creator_id: str | None,
        category: str,
        title: str = "",
        tags: str = "",
        duration_sec: int = 300,
    ) -> InfluencerIntelResponse:
        if masked_creator_id and masked_creator_id in self.catalog_by_masked.index:
            row_df = self.catalog_by_masked.loc[[masked_creator_id]].copy()
            used_id = masked_creator_id
        else:
            # Cold-start / category-representative fallback
            cat_rows = self.catalog[self.catalog["category"] == category]
            base_df = cat_rows if not cat_rows.empty else self.catalog
            row_df = base_df.iloc[[0]].copy()
            for col in NUMERIC_FEATURE_COLS:
                if col.startswith("creator_prior_"):
                    row_df[col] = -1.0
            row_df["creator_prior_post_count"] = 0.0
            row_df["ts_missing_join"] = 1.0
            row_df["category"] = category
            used_id = masked_creator_id or "Creator-ColdStart"

        preds = self.predict_batch(
            row_df,
            title_override=title,
            tags_override=tags,
            duration_override=duration_sec,
        )
        p = preds[0]
        return InfluencerIntelResponse(
            masked_creator_id=used_id,
            predicted_views=PredictedViewsRange(
                low=p["low"],
                point=p["point"],
                high=p["high"],
                target_label=TARGET_LABEL,
            ),
            confidence=p["confidence"],
            sample_size=p["sample_size"],
            caveats=self.metadata.get("caveats", []),
        )


@lru_cache(maxsize=1)
def get_influencer_intel_service() -> InfluencerIntelService:
    return InfluencerIntelService.from_disk()
