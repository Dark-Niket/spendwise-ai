"""D2-03: Anti-leakage and chronological split tests."""
from __future__ import annotations

import sys
from pathlib import Path

import numpy as np
import pandas as pd

BACKEND_DIR = Path(__file__).resolve().parents[1]
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from app.data.features import (
    ALL_MODEL_INPUT_COLS,
    FORBIDDEN_LEAKAGE_COLS,
    build_point_in_time_features,
)
from app.data.splits import chronological_split


def _synthetic_posts_and_ts():
    posts = pd.DataFrame(
        [
            {
                "creator_id": "CR_0001",
                "video_id": "v1",
                "upload_date": "2018-06-01",
                "crawl_date": "2019-11-01",
                "title": "First video",
                "tags": "skincare,sunscreen",
                "category": "Howto & Style",
                "duration": 200,
                "views": 1000,
                "likes": 50,
            },
            {
                "creator_id": "CR_0001",
                "video_id": "v2",
                "upload_date": "2018-07-01",
                "crawl_date": "2019-11-01",
                "title": "Second video",
                "tags": "routine",
                "category": "Howto & Style",
                "duration": 300,
                "views": 5000,
                "likes": 250,
            },
            {
                "creator_id": "CR_0001",
                "video_id": "v3",
                "upload_date": "2019-02-01",
                "crawl_date": "2019-11-01",
                "title": "Third video",
                "tags": "review",
                "category": "Howto & Style",
                "duration": 400,
                "views": 999999,
                "likes": 9999,
            },
            {
                "creator_id": "CR_0001",
                "video_id": "v4",
                "upload_date": "2019-06-01",
                "crawl_date": "2019-11-01",
                "title": "Fourth video",
                "tags": "summer",
                "category": "Howto & Style",
                "duration": 250,
                "views": 2000,
                "likes": 100,
            },
        ]
    )
    ts = pd.DataFrame(
        [
            {
                "creator_id": "CR_0001",
                "datetime": "2018-05-15 00:00:00",
                "category": "Howto & Style",
                "views": 10000,
                "delta_views": 500,
                "subs": 1000,
                "delta_subs": 20,
                "videos": 10,
                "delta_videos": 1,
                "activity": 1.0,
            },
            {
                # Exact same date as v2 upload_date -> MUST BE EXCLUDED!
                "creator_id": "CR_0001",
                "datetime": "2018-07-01 00:00:00",
                "category": "Howto & Style",
                "views": 9999999,
                "delta_views": 999999,
                "subs": 888888,
                "delta_subs": 88888,
                "videos": 99,
                "delta_videos": 5,
                "activity": 9.0,
            },
            {
                # Future snapshot after v4 -> MUST BE EXCLUDED!
                "creator_id": "CR_0001",
                "datetime": "2019-07-01 00:00:00",
                "category": "Howto & Style",
                "views": 77777777,
                "delta_views": 777777,
                "subs": 777777,
                "delta_subs": 7777,
                "videos": 150,
                "delta_videos": 2,
                "activity": 5.0,
            },
        ]
    )
    return posts, ts


def test_forbidden_columns_absent_from_model_inputs():
    assert set(ALL_MODEL_INPUT_COLS).isdisjoint(FORBIDDEN_LEAKAGE_COLS)
    assert "crawl_date" not in ALL_MODEL_INPUT_COLS
    assert "likes" not in ALL_MODEL_INPUT_COLS


def test_point_in_time_ts_excludes_same_date_and_future_snapshots():
    posts, ts = _synthetic_posts_and_ts()
    feats = build_point_in_time_features(posts, ts)
    v2 = feats[feats["video_id"] == "v2"].iloc[0]
    # v2 is on 2018-07-01; the 2018-07-01 snapshot (subs=888888) MUST NOT be joined!
    # Instead, the 2018-05-15 snapshot (subs=1000) must be used.
    assert np.isclose(v2["ts_log_subs"], np.log1p(1000))
    assert v2["ts_missing_join"] == 0.0


def test_rolling_creator_features_exclude_target_and_future_posts():
    posts, ts = _synthetic_posts_and_ts()
    feats = build_point_in_time_features(posts, ts).sort_values("upload_dt").reset_index(drop=True)

    # v1 (index 0): 0 prior posts
    assert feats.loc[0, "creator_prior_post_count"] == 0
    assert feats.loc[0, "creator_prior_log_views_mean_5"] == -1.0

    # v2 (index 1): only v1 (views=1000) is prior; v3 (views=999999) is future and must NOT leak!
    assert feats.loc[1, "creator_prior_post_count"] == 1
    assert np.isclose(feats.loc[1, "creator_prior_log_views_mean_5"], np.log1p(1000), atol=1e-4)

    # v3 (index 2): prior are v1 (1000) and v2 (5000); v3's own 999999 must NOT leak!
    expected_mean = np.mean([np.log1p(1000), np.log1p(5000)])
    assert feats.loc[2, "creator_prior_post_count"] == 2
    assert np.isclose(feats.loc[2, "creator_prior_log_views_mean_5"], expected_mean, atol=1e-4)


def test_chronological_split_ordering():
    posts, ts = _synthetic_posts_and_ts()
    feats = build_point_in_time_features(posts, ts)
    train_df, val_df, test_df = chronological_split(feats)

    assert len(train_df) == 2
    assert len(val_df) == 1
    assert len(test_df) == 1
    assert train_df["upload_dt"].max() < val_df["upload_dt"].min()
    assert val_df["upload_dt"].max() < test_df["upload_dt"].min()
