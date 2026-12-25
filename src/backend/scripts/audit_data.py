"""D2-01: Audit posts.csv.gz and timeseries.csv.gz without modifying raw files.

Produces:
- reports/generated/data_audit.json
- reports/generated/data_audit.md
"""
from __future__ import annotations

import json
import sys
from pathlib import Path

import numpy as np
import pandas as pd

BACKEND_DIR = Path(__file__).resolve().parents[1]
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from app.core.config import POSTS_RAW_PATH, REPORTS_DIR, TIMESERIES_RAW_PATH


def _series_quantiles(s: pd.Series) -> dict[str, float | int | None]:
    clean = pd.to_numeric(s, errors="coerce").dropna()
    if clean.empty:
        return {"count": 0, "min": None, "p50": None, "p90": None, "p99": None, "max": None}
    return {
        "count": int(clean.shape[0]),
        "min": float(clean.min()),
        "p50": float(clean.quantile(0.50)),
        "p90": float(clean.quantile(0.90)),
        "p99": float(clean.quantile(0.99)),
        "max": float(clean.max()),
        "negatives": int((clean < 0).sum()),
    }


def run_audit(
    posts_path: Path = POSTS_RAW_PATH,
    timeseries_path: Path = TIMESERIES_RAW_PATH,
    out_dir: Path = REPORTS_DIR,
) -> dict:
    if not posts_path.exists():
        raise FileNotFoundError(f"Missing raw dataset: {posts_path}")
    if not timeseries_path.exists():
        raise FileNotFoundError(f"Missing raw dataset: {timeseries_path}")

    out_dir.mkdir(parents=True, exist_ok=True)

    posts = pd.read_csv(posts_path, compression="gzip", low_memory=False)
    ts = pd.read_csv(timeseries_path, compression="gzip", low_memory=False)

    posts["upload_date_parsed"] = pd.to_datetime(posts["upload_date"], errors="coerce")
    posts["crawl_date_parsed"] = pd.to_datetime(posts["crawl_date"], errors="coerce")
    ts["datetime_parsed"] = pd.to_datetime(ts["datetime"], errors="coerce")

    posts_creators = set(posts["creator_id"].dropna().astype(str))
    ts_creators = set(ts["creator_id"].dropna().astype(str))
    overlap = posts_creators & ts_creators

    crawl_before_upload = int(
        (posts["crawl_date_parsed"] < posts["upload_date_parsed"]).sum()
    )
    post_age_days = (posts["crawl_date_parsed"] - posts["upload_date_parsed"]).dt.days

    ts_counts = ts.groupby("creator_id").size()
    post_counts = posts.groupby("creator_id").size()

    audit = {
        "posts": {
            "rows": int(len(posts)),
            "columns": list(posts.columns),
            "unique_creators": int(len(posts_creators)),
            "unique_videos": int(posts["video_id"].nunique(dropna=True))
            if "video_id" in posts.columns
            else None,
            "exact_duplicate_rows": int(posts.duplicated().sum()),
            "missing_counts": {k: int(v) for k, v in posts.isna().sum().to_dict().items()},
            "upload_date_min": str(posts["upload_date_parsed"].min().date()),
            "upload_date_max": str(posts["upload_date_parsed"].max().date()),
            "crawl_date_min": str(posts["crawl_date_parsed"].min().date()),
            "crawl_date_max": str(posts["crawl_date_parsed"].max().date()),
            "crawl_before_upload_rows": crawl_before_upload,
            "post_age_days_quantiles": _series_quantiles(post_age_days),
            "views_quantiles": _series_quantiles(posts["views"]),
            "likes_quantiles": _series_quantiles(posts["likes"]),
            "duration_quantiles": _series_quantiles(posts["duration"]),
            "posts_per_creator_quantiles": _series_quantiles(post_counts),
            "top_categories": {
                str(k): int(v)
                for k, v in posts["category"].fillna("Unknown").value_counts().head(20).items()
            },
        },
        "timeseries": {
            "rows": int(len(ts)),
            "columns": list(ts.columns),
            "unique_creators": int(len(ts_creators)),
            "exact_duplicate_rows": int(ts.duplicated().sum()),
            "missing_counts": {k: int(v) for k, v in ts.isna().sum().to_dict().items()},
            "datetime_min": str(ts["datetime_parsed"].min()),
            "datetime_max": str(ts["datetime_parsed"].max()),
            "rows_per_creator_quantiles": _series_quantiles(ts_counts),
            "views_quantiles": _series_quantiles(ts["views"]),
            "subs_quantiles": _series_quantiles(ts["subs"]),
            "delta_views_quantiles": _series_quantiles(ts["delta_views"]),
            "delta_subs_quantiles": _series_quantiles(ts["delta_subs"]),
        },
        "overlap": {
            "posts_creators": int(len(posts_creators)),
            "timeseries_creators": int(len(ts_creators)),
            "common_creators": int(len(overlap)),
            "posts_only_creators": int(len(posts_creators - ts_creators)),
            "timeseries_only_creators": int(len(ts_creators - posts_creators)),
        },
    }

    json_path = out_dir / "data_audit.json"
    md_path = out_dir / "data_audit.md"
    json_path.write_text(json.dumps(audit, indent=2), encoding="utf-8")

    md_lines = [
        "# SpendWise AI — Data Audit Report",
        "",
        "## 1. Posts (`posts.csv.gz`)",
        f"- Rows: **{audit['posts']['rows']:,}** | Unique creators: **{audit['posts']['unique_creators']}**",
        f"- Upload date range: `{audit['posts']['upload_date_min']}` to `{audit['posts']['upload_date_max']}`",
        f"- Crawl date range: `{audit['posts']['crawl_date_min']}` to `{audit['posts']['crawl_date_max']}`",
        f"- Exact duplicate rows: {audit['posts']['exact_duplicate_rows']}",
        f"- Rows with `crawl_date < upload_date`: {audit['posts']['crawl_before_upload_rows']}",
        f"- Views median / p90 / p99 / max: {audit['posts']['views_quantiles']['p50']:,.0f} / "
        f"{audit['posts']['views_quantiles']['p90']:,.0f} / "
        f"{audit['posts']['views_quantiles']['p99']:,.0f} / "
        f"{audit['posts']['views_quantiles']['max']:,.0f}",
        "",
        "## 2. Time-series (`timeseries.csv.gz`)",
        f"- Rows: **{audit['timeseries']['rows']:,}** | Unique creators: **{audit['timeseries']['unique_creators']}**",
        f"- Datetime range: `{audit['timeseries']['datetime_min']}` to `{audit['timeseries']['datetime_max']}`",
        f"- Exact duplicate rows: {audit['timeseries']['exact_duplicate_rows']}",
        "",
        "## 3. Creator Overlap & Leakage Guardrails",
        f"- Common creators: **{audit['overlap']['common_creators']}**",
        f"- Posts-only creators: {audit['overlap']['posts_only_creators']}",
        f"- Time-series-only creators: {audit['overlap']['timeseries_only_creators']}",
        "- `crawl_date` and `likes` are post-outcome fields and are excluded from pre-publication inference features.",
        "",
    ]
    md_path.write_text("\n".join(md_lines), encoding="utf-8")
    return audit


if __name__ == "__main__":
    summary = run_audit()
    print(f"Audit complete: {summary['posts']['rows']} posts, {summary['timeseries']['rows']} timeseries rows.")
