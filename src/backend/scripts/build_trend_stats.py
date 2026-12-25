"""Build lightweight Trend Scout historical momentum statistics (models/trend_stats.joblib)."""
from __future__ import annotations

import sys
from pathlib import Path

import joblib
import numpy as np
import pandas as pd

BACKEND_DIR = Path(__file__).resolve().parents[1]
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from app.core.config import MODELS_DIR, POSTS_RAW_PATH


def build_trend_stats(posts_path: Path = POSTS_RAW_PATH, models_dir: Path = MODELS_DIR) -> dict:
    models_dir.mkdir(parents=True, exist_ok=True)
    posts = pd.read_csv(
        posts_path,
        compression="gzip",
        usecols=["upload_date", "category", "tags", "views"],
        low_memory=False,
    )
    posts["upload_dt"] = pd.to_datetime(posts["upload_date"], errors="coerce")
    posts = posts.dropna(subset=["upload_dt"]).copy()
    posts["category"] = posts["category"].fillna("Unknown").astype(str)
    posts["log_views"] = np.log1p(np.maximum(pd.to_numeric(posts["views"], errors="coerce").fillna(0.0), 0.0))

    max_dt = posts["upload_dt"].max()
    recent_start = max_dt - pd.Timedelta(weeks=12)
    prior_start = recent_start - pd.Timedelta(weeks=12)

    recent = posts[posts["upload_dt"] >= recent_start]
    prior = posts[(posts["upload_dt"] >= prior_start) & (posts["upload_dt"] < recent_start)]

    categories: dict[str, dict] = {}
    for cat in posts["category"].unique():
        r_cat = recent[recent["category"] == cat]
        p_cat = prior[prior["category"] == cat]
        sample_size = int(len(r_cat) + len(p_cat))
        r_rate = (len(r_cat) + 1.0) / max(1, len(recent))
        p_rate = (len(p_cat) + 1.0) / max(1, len(prior))
        vol_mom = float(np.log((r_rate + 1e-6) / (p_rate + 1e-6)))
        lv_mom = float((r_cat["log_views"].mean() if len(r_cat) else 0.0) - (p_cat["log_views"].mean() if len(p_cat) else 0.0))
        momentum = 0.6 * vol_mom + 0.4 * lv_mom
        categories[str(cat)] = {
            "sample_size": sample_size,
            "recent_count": int(len(r_cat)),
            "prior_count": int(len(p_cat)),
            "momentum_score": round(momentum, 4),
        }

    # Top normalized tags
    def _explode_tags(df: pd.DataFrame) -> pd.Series:
        s = df["tags"].dropna().astype(str).str.lower().str.split(",").explode().str.strip()
        return s[s.str.len() >= 3]

    r_tags = _explode_tags(recent).value_counts()
    p_tags = _explode_tags(prior).value_counts()
    top_tags = (r_tags.add(p_tags, fill_value=0)).sort_values(ascending=False).head(300).index

    tags_dict: dict[str, dict] = {}
    for t in top_tags:
        rc = int(r_tags.get(t, 0))
        pc = int(p_tags.get(t, 0))
        r_rate = (rc + 1.0) / max(1, len(recent))
        p_rate = (pc + 1.0) / max(1, len(prior))
        tags_dict[str(t)] = {
            "sample_size": rc + pc,
            "recent_count": rc,
            "prior_count": pc,
            "momentum_score": round(float(np.log((r_rate + 1e-6) / (p_rate + 1e-6))), 4),
        }

    stats = {
        "window_desc": f"{recent_start.date()}..{max_dt.date()} vs {prior_start.date()}..{recent_start.date()}",
        "categories": categories,
        "tags": tags_dict,
    }
    joblib.dump(stats, models_dir / "trend_stats.joblib", compress=3)
    print(f"Saved trend_stats.joblib ({len(categories)} categories, {len(tags_dict)} tags).")
    return stats


if __name__ == "__main__":
    build_trend_stats()
