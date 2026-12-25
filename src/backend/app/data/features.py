"""Point-in-time feature engineering for SpendWise AI.

Strict anti-leakage guarantees:
1. `crawl_date` and `likes` are NEVER included in model features.
2. Time-series snapshots are joined strictly with `datetime < upload_date`
   (`allow_exact_matches=False`).
3. Creator rolling features use only prior posts (`shift(1)` after sorting by
   `upload_date, video_id`).
"""
from __future__ import annotations

import numpy as np
import pandas as pd

FORBIDDEN_LEAKAGE_COLS = frozenset({"crawl_date", "likes", "views", "log_views"})

NUMERIC_FEATURE_COLS = [
    "creator_prior_post_count",
    "creator_prior_log_views_mean_5",
    "creator_prior_log_views_median_5",
    "creator_prior_log_views_mean_10",
    "creator_prior_log_views_median_10",
    "creator_prior_log_views_mean_20",
    "creator_prior_log_views_median_20",
    "creator_prior_log_views_iqr_20",
    "creator_prior_trend_slope_10",
    "creator_days_since_last_post",
    "ts_missing_join",
    "ts_log_views",
    "ts_log_subs",
    "ts_log_delta_views",
    "ts_log_delta_subs",
    "ts_videos",
    "ts_delta_videos",
    "ts_activity",
    "ts_days_since_snapshot",
    "duration_log",
    "upload_month",
    "upload_dayofweek",
    "title_len",
    "tags_count",
    "has_tags",
]

CATEGORICAL_FEATURE_COLS = ["category"]
TEXT_FEATURE_COL = "text_combined"
ALL_MODEL_INPUT_COLS = NUMERIC_FEATURE_COLS + CATEGORICAL_FEATURE_COLS + [TEXT_FEATURE_COL]


def _rolling_slope(arr: np.ndarray) -> float:
    n = len(arr)
    if n < 2:
        return 0.0
    x = np.arange(n, dtype=np.float64)
    x_mean = x.mean()
    y_mean = arr.mean()
    denom = np.sum((x - x_mean) ** 2)
    if denom == 0.0:
        return 0.0
    return float(np.sum((x - x_mean) * (arr - y_mean)) / denom)


def _rolling_iqr(arr: np.ndarray) -> float:
    if len(arr) < 2:
        return 0.0
    q75, q25 = np.percentile(arr, [75, 25])
    return float(q75 - q25)


def mask_creator_id(creator_id: str) -> str:
    """Convert raw creator_id (e.g. CR_0012) to masked Creator-012 format."""
    s = str(creator_id).strip()
    if s.startswith("CR_"):
        num = s[3:].lstrip("0") or "0"
        return f"Creator-{int(num):03d}"
    return f"Creator-{abs(hash(s)) % 10000:04d}"


def build_point_in_time_features(
    posts_df: pd.DataFrame,
    timeseries_df: pd.DataFrame,
    compute_slow_rolling: bool = True,
) -> pd.DataFrame:
    """Build leakage-free point-in-time feature table from raw posts & timeseries."""
    posts = posts_df.copy()
    ts = timeseries_df.copy()

    posts["creator_id"] = posts["creator_id"].astype(str)
    posts["video_id"] = posts["video_id"].astype(str)
    posts["upload_dt"] = pd.to_datetime(posts["upload_date"], errors="coerce")
    posts = posts.dropna(subset=["upload_dt"]).copy()

    # Deterministic chronological sort per creator
    posts = posts.sort_values(["upload_dt", "creator_id", "video_id"]).reset_index(drop=True)
    posts["log_views"] = np.log1p(np.maximum(pd.to_numeric(posts["views"], errors="coerce").fillna(0.0), 0.0))

    # --- 1. Strictly prior creator rolling features ---
    # Group by creator_id; shift(1) guarantees target post & future posts are excluded.
    posts = posts.sort_values(["creator_id", "upload_dt", "video_id"]).reset_index(drop=True)
    g = posts.groupby("creator_id", sort=False)

    posts["creator_prior_post_count"] = g.cumcount().astype(np.float32)
    shifted_lv = g["log_views"].shift(1)

    for w in (5, 10, 20):
        posts[f"creator_prior_log_views_mean_{w}"] = (
            shifted_lv.groupby(posts["creator_id"])
            .rolling(w, min_periods=1)
            .mean()
            .reset_index(level=0, drop=True)
            .astype(np.float32)
        )
        posts[f"creator_prior_log_views_median_{w}"] = (
            shifted_lv.groupby(posts["creator_id"])
            .rolling(w, min_periods=1)
            .median()
            .reset_index(level=0, drop=True)
            .astype(np.float32)
        )

    if compute_slow_rolling:
        r20 = shifted_lv.groupby(posts["creator_id"]).rolling(20, min_periods=2)
        q75 = r20.quantile(0.75).reset_index(level=0, drop=True)
        q25 = r20.quantile(0.25).reset_index(level=0, drop=True)
        posts["creator_prior_log_views_iqr_20"] = (q75 - q25).fillna(0.0).astype(np.float32)

        # Fast vectorized trend proxy: (recent 5 mean - prior 10 mean)
        posts["creator_prior_trend_slope_10"] = (
            (posts["creator_prior_log_views_mean_5"] - posts["creator_prior_log_views_mean_10"])
            .fillna(0.0)
            .astype(np.float32)
        )
    else:
        posts["creator_prior_log_views_iqr_20"] = np.float32(0.0)
        posts["creator_prior_trend_slope_10"] = np.float32(0.0)

    prev_dt = g["upload_dt"].shift(1)
    posts["creator_days_since_last_post"] = (
        (posts["upload_dt"] - prev_dt).dt.days.fillna(-1).astype(np.float32)
    )

    # --- 2. Strictly prior time-series snapshot (datetime < upload_dt) ---
    ts["creator_id"] = ts["creator_id"].astype(str)
    ts["ts_dt"] = pd.to_datetime(ts["datetime"], errors="coerce")
    ts = ts.dropna(subset=["ts_dt"]).sort_values(["ts_dt", "creator_id"]).reset_index(drop=True)

    posts_for_asof = posts.sort_values(["upload_dt", "creator_id", "video_id"]).reset_index(drop=True)
    ts_cols = [
        "creator_id",
        "ts_dt",
        "views",
        "delta_views",
        "subs",
        "delta_subs",
        "videos",
        "delta_videos",
        "activity",
    ]
    ts_clean = ts[ts_cols].rename(
        columns={
            "views": "ts_raw_views",
            "delta_views": "ts_raw_delta_views",
            "subs": "ts_raw_subs",
            "delta_subs": "ts_raw_delta_subs",
            "videos": "ts_raw_videos",
            "delta_videos": "ts_raw_delta_videos",
            "activity": "ts_raw_activity",
        }
    )

    merged = pd.merge_asof(
        posts_for_asof,
        ts_clean,
        left_on="upload_dt",
        right_on="ts_dt",
        by="creator_id",
        direction="backward",
        allow_exact_matches=False,
    )

    merged["ts_missing_join"] = merged["ts_dt"].isna().astype(np.float32)
    merged["ts_log_views"] = np.log1p(np.maximum(merged["ts_raw_views"].fillna(0.0), 0.0)).astype(np.float32)
    merged["ts_log_subs"] = np.log1p(np.maximum(merged["ts_raw_subs"].fillna(0.0), 0.0)).astype(np.float32)
    merged["ts_log_delta_views"] = np.log1p(np.maximum(merged["ts_raw_delta_views"].fillna(0.0), 0.0)).astype(np.float32)
    merged["ts_log_delta_subs"] = np.log1p(np.maximum(merged["ts_raw_delta_subs"].fillna(0.0), 0.0)).astype(np.float32)
    merged["ts_videos"] = merged["ts_raw_videos"].fillna(0.0).astype(np.float32)
    merged["ts_delta_videos"] = merged["ts_raw_delta_videos"].fillna(0.0).astype(np.float32)
    merged["ts_activity"] = merged["ts_raw_activity"].fillna(0.0).astype(np.float32)
    merged["ts_days_since_snapshot"] = (
        (merged["upload_dt"] - merged["ts_dt"]).dt.days.fillna(-1).astype(np.float32)
    )

    # --- 3. Post descriptors (pre-publication only) ---
    dur = pd.to_numeric(merged["duration"], errors="coerce").fillna(0.0).clip(lower=0.0, upper=86400.0)
    merged["duration_log"] = np.log1p(dur).astype(np.float32)
    merged["upload_month"] = merged["upload_dt"].dt.month.astype(np.float32)
    merged["upload_dayofweek"] = merged["upload_dt"].dt.dayofweek.astype(np.float32)

    title_str = merged["title"].fillna("").astype(str)
    tags_str = merged["tags"].fillna("").astype(str)
    merged["title_len"] = title_str.str.len().astype(np.float32)
    merged["has_tags"] = (tags_str.str.len() > 0).astype(np.float32)
    merged["tags_count"] = tags_str.apply(lambda s: len([t for t in s.split(",") if t.strip()]) if s else 0).astype(np.float32)
    merged["category"] = merged["category"].fillna("Unknown").astype(str)
    merged["text_combined"] = (title_str + " " + tags_str.str.replace(",", " ", regex=False)).str.strip()

    # Fill remaining numeric prior-post NaNs (e.g. creator's very first post) with -1.0
    for col in NUMERIC_FEATURE_COLS:
        merged[col] = merged[col].fillna(-1.0).astype(np.float32)

    # Drop raw post-outcome columns from feature return? Keep upload_dt, creator_id, video_id, log_views, views for evaluation/indexing,
    # and assert none of FORBIDDEN_LEAKAGE_COLS are in ALL_MODEL_INPUT_COLS.
    overlap = set(ALL_MODEL_INPUT_COLS) & FORBIDDEN_LEAKAGE_COLS
    assert not overlap, f"Leakage columns detected in model inputs: {overlap}"

    keep_cols = ["creator_id", "video_id", "upload_dt", "log_views"] + ALL_MODEL_INPUT_COLS
    return merged[keep_cols].copy()
