"""D2-04 to D2-07 & D2-12: Offline CPU-first training, baseline comparison,
conformal interval calibration, and evaluation artifact generation.
"""
from __future__ import annotations

import os
os.environ.setdefault("LOKY_MAX_CPU_COUNT", "4")

import hashlib
import json
import sys
import time
from datetime import datetime, timezone
from pathlib import Path

import joblib
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
from scipy.stats import spearmanr
from sklearn.decomposition import TruncatedSVD
from sklearn.ensemble import HistGradientBoostingRegressor, RandomForestRegressor
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics import mean_absolute_error, median_absolute_error, root_mean_squared_error
from sklearn.preprocessing import OrdinalEncoder

BACKEND_DIR = Path(__file__).resolve().parents[1]
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from app.core.config import (
    MODELS_DIR,
    POSTS_RAW_PATH,
    RANDOM_SEED,
    REPORTS_DIR,
    TARGET_LABEL,
    TIMESERIES_RAW_PATH,
    TRAIN_END_DATE,
    VAL_END_DATE,
)
from app.data.features import (
    CATEGORICAL_FEATURE_COLS,
    NUMERIC_FEATURE_COLS,
    TEXT_FEATURE_COL,
    build_point_in_time_features,
    mask_creator_id,
)
from app.data.splits import chronological_split


def _file_sha256_short(path: Path) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()[:12]


def _eval_regression(y_true: np.ndarray, y_pred: np.ndarray) -> dict[str, float]:
    rho, _ = spearmanr(y_true, y_pred)
    return {
        "mae_log": round(float(mean_absolute_error(y_true, y_pred)), 4),
        "rmse_log": round(float(root_mean_squared_error(y_true, y_pred)), 4),
        "medae_log": round(float(median_absolute_error(y_true, y_pred)), 4),
        "spearman": round(float(0.0 if np.isnan(rho) else rho), 4),
    }


def _history_bucket(prior_count: np.ndarray) -> np.ndarray:
    return np.where(
        prior_count < 5,
        "sparse_0_4",
        np.where(prior_count < 20, "moderate_5_19", "established_20_plus"),
    )


def _build_creator_catalog(
    posts: pd.DataFrame,
    ts: pd.DataFrame,
    feats: pd.DataFrame,
) -> pd.DataFrame:
    """Build lightweight per-creator inference catalog (masked IDs, latest point-in-time stats)."""
    latest_feats = (
        feats.sort_values("upload_dt")
        .groupby("creator_id", as_index=False)
        .last()
    )
    # Also compute each creator's recent tags/titles for Trend Scout & Auditor
    posts_sorted = posts.sort_values(["creator_id", "upload_date"]).copy()
    posts_sorted["tags_clean"] = posts_sorted["tags"].fillna("").astype(str)
    posts_sorted["title_clean"] = posts_sorted["title"].fillna("").astype(str)
    posts_sorted["log_views"] = np.log1p(np.maximum(pd.to_numeric(posts_sorted["views"], errors="coerce").fillna(0.0), 0.0))

    agg = posts_sorted.groupby("creator_id").agg(
        total_posts=("video_id", "count"),
        recent_titles=("title_clean", lambda s: " | ".join(s.tail(10).tolist())),
        recent_tags=("tags_clean", lambda s: ",".join([t for t in s.tail(15).tolist() if t])),
        title_unique_ratio=("title_clean", lambda s: float(s.nunique() / max(len(s), 1))),
        tags_missing_rate=("tags", lambda s: float(s.isna().mean())),
        lv_median=("log_views", "median"),
        lv_q25=("log_views", lambda s: float(np.percentile(s, 25))),
        lv_q75=("log_views", lambda s: float(np.percentile(s, 75))),
        lv_last=("log_views", "last"),
        duration_median=("duration", "median"),
    ).reset_index()

    # Latest time-series snapshot per creator (for subs/views context & simulated fee tier)
    ts_latest = (
        ts.assign(ts_dt=pd.to_datetime(ts["datetime"], errors="coerce"))
        .sort_values("ts_dt")
        .groupby("creator_id", as_index=False)
        .last()[["creator_id", "subs", "views", "delta_views", "delta_subs", "activity"]]
        .rename(columns={"views": "channel_views", "subs": "channel_subs"})
    )

    catalog = latest_feats.merge(agg, on="creator_id", how="left").merge(ts_latest, on="creator_id", how="left")
    catalog["masked_creator_id"] = catalog["creator_id"].apply(mask_creator_id)
    return catalog


def train_and_evaluate(
    posts_path: Path = POSTS_RAW_PATH,
    ts_path: Path = TIMESERIES_RAW_PATH,
    models_dir: Path = MODELS_DIR,
    reports_dir: Path = REPORTS_DIR,
) -> dict:
    t0 = time.perf_counter()
    models_dir.mkdir(parents=True, exist_ok=True)
    reports_dir.mkdir(parents=True, exist_ok=True)

    print("Loading raw datasets...")
    posts = pd.read_csv(posts_path, compression="gzip", low_memory=False)
    ts = pd.read_csv(ts_path, compression="gzip", low_memory=False)

    print("Building point-in-time features...")
    feats = build_point_in_time_features(posts, ts, compute_slow_rolling=True)
    train_df, val_df, test_df = chronological_split(feats)

    print(f"Split sizes -> train: {len(train_df):,}, val: {len(val_df):,}, test: {len(test_df):,}")
    assert train_df["upload_dt"].max() < val_df["upload_dt"].min()
    assert val_df["upload_dt"].max() < test_df["upload_dt"].min()

    # Fit text & categorical transformers ONLY on train_df
    tfidf = TfidfVectorizer(max_features=300, min_df=5, ngram_range=(1, 2), stop_words="english")
    svd = TruncatedSVD(n_components=16, random_state=RANDOM_SEED)
    cat_enc = OrdinalEncoder(handle_unknown="use_encoded_value", unknown_value=-1)

    train_tfidf = tfidf.fit_transform(train_df[TEXT_FEATURE_COL].fillna(""))
    train_svd = svd.fit_transform(train_tfidf).astype(np.float32)
    val_svd = svd.transform(tfidf.transform(val_df[TEXT_FEATURE_COL].fillna(""))).astype(np.float32)
    test_svd = svd.transform(tfidf.transform(test_df[TEXT_FEATURE_COL].fillna(""))).astype(np.float32)

    train_cat = cat_enc.fit_transform(train_df[CATEGORICAL_FEATURE_COLS]).astype(np.float32)
    val_cat = cat_enc.transform(val_df[CATEGORICAL_FEATURE_COLS]).astype(np.float32)
    test_cat = cat_enc.transform(test_df[CATEGORICAL_FEATURE_COLS]).astype(np.float32)

    X_train = np.hstack([train_df[NUMERIC_FEATURE_COLS].to_numpy(dtype=np.float32), train_cat, train_svd])
    X_val = np.hstack([val_df[NUMERIC_FEATURE_COLS].to_numpy(dtype=np.float32), val_cat, val_svd])
    X_test = np.hstack([test_df[NUMERIC_FEATURE_COLS].to_numpy(dtype=np.float32), test_cat, test_svd])

    y_train = train_df["log_views"].to_numpy(dtype=np.float64)
    y_val = val_df["log_views"].to_numpy(dtype=np.float64)
    y_test = test_df["log_views"].to_numpy(dtype=np.float64)

    # --- Baselines ---
    global_train_median = float(np.median(y_train))
    cat_medians = train_df.groupby("category")["log_views"].median().to_dict()

    def _recent_median_pred(df_split: pd.DataFrame) -> np.ndarray:
        vals = df_split["creator_prior_log_views_median_10"].to_numpy(dtype=np.float64)
        return np.where(vals < 0.0, global_train_median, vals)

    def _category_median_pred(df_split: pd.DataFrame) -> np.ndarray:
        return df_split["category"].map(cat_medians).fillna(global_train_median).to_numpy(dtype=np.float64)

    val_pred_recent = _recent_median_pred(val_df)
    test_pred_recent = _recent_median_pred(test_df)
    val_pred_cat = _category_median_pred(val_df)
    test_pred_cat = _category_median_pred(test_df)

    # --- Trained CPU-friendly models ---
    print("Training HistGradientBoostingRegressor...")
    hgb = HistGradientBoostingRegressor(
        max_iter=250,
        learning_rate=0.06,
        max_leaf_nodes=63,
        min_samples_leaf=30,
        l2_regularization=1.0,
        random_state=RANDOM_SEED,
    )
    hgb.fit(X_train, y_train)
    val_pred_hgb = hgb.predict(X_val)
    test_pred_hgb = hgb.predict(X_test)

    print("Training RandomForestRegressor...")
    rf = RandomForestRegressor(
        n_estimators=30,
        max_depth=12,
        min_samples_leaf=25,
        max_samples=50000,
        n_jobs=1,
        random_state=RANDOM_SEED,
    )
    rf.fit(X_train, y_train)
    val_pred_rf = rf.predict(X_val)
    test_pred_rf = rf.predict(X_test)

    val_metrics = {
        "creator_recent_median": _eval_regression(y_val, val_pred_recent),
        "category_median": _eval_regression(y_val, val_pred_cat),
        "hist_gradient_boosting": _eval_regression(y_val, val_pred_hgb),
        "random_forest": _eval_regression(y_val, val_pred_rf),
    }
    test_metrics = {
        "creator_recent_median": _eval_regression(y_test, test_pred_recent),
        "category_median": _eval_regression(y_test, test_pred_cat),
        "hist_gradient_boosting": _eval_regression(y_test, test_pred_hgb),
        "random_forest": _eval_regression(y_test, test_pred_rf),
    }

    # Select best model on validation MAE
    best_name = min(
        ["hist_gradient_boosting", "random_forest"],
        key=lambda k: val_metrics[k]["mae_log"],
    )
    best_model = hgb if best_name == "hist_gradient_boosting" else rf
    val_pred_best = val_pred_hgb if best_name == "hist_gradient_boosting" else val_pred_rf
    test_pred_best = test_pred_hgb if best_name == "hist_gradient_boosting" else test_pred_rf

    # --- Conformal interval calibration (nominal 80%) on validation set ---
    val_abs_res = np.abs(y_val - val_pred_best)
    q80_global = float(np.quantile(val_abs_res, 0.80))

    val_buckets = _history_bucket(val_df["creator_prior_post_count"].to_numpy())
    q80_by_bucket: dict[str, float] = {}
    for b in ("sparse_0_4", "moderate_5_19", "established_20_plus"):
        mask = val_buckets == b
        q80_by_bucket[b] = float(np.quantile(val_abs_res[mask], 0.80)) if mask.sum() >= 30 else q80_global

    test_buckets = _history_bucket(test_df["creator_prior_post_count"].to_numpy())
    test_q = np.array([q80_by_bucket[b] for b in test_buckets])
    covered = (y_test >= (test_pred_best - test_q)) & (y_test <= (test_pred_best + test_q))
    empirical_coverage = round(float(covered.mean()), 4)
    avg_interval_width_log = round(float((2.0 * test_q).mean()), 4)

    bucket_breakdown = {}
    for b in ("sparse_0_4", "moderate_5_19", "established_20_plus"):
        m = test_buckets == b
        if m.sum() > 0:
            bucket_breakdown[b] = {
                "count": int(m.sum()),
                **_eval_regression(y_test[m], test_pred_best[m]),
                "coverage_80": round(float(covered[m].mean()), 4),
                "q80_radius_log": round(float(q80_by_bucket[b]), 4),
            }

    # Category breakdown on test set (top 10 categories)
    cat_breakdown = {}
    for cat, grp in test_df.groupby("category"):
        if len(grp) >= 50:
            idx = grp.index
            pos = test_df.index.get_indexer(idx)
            cat_breakdown[str(cat)] = {
                "count": int(len(grp)),
                **_eval_regression(y_test[pos], test_pred_best[pos]),
            }

    elapsed_sec = round(time.perf_counter() - t0, 2)

    feature_names = (
        list(NUMERIC_FEATURE_COLS)
        + list(CATEGORICAL_FEATURE_COLS)
        + [f"text_svd_{i}" for i in range(16)]
    )

    metadata = {
        "model_name": best_name,
        "target": "log1p(views)",
        "target_label": TARGET_LABEL,
        "trained_at_utc": datetime.now(timezone.utc).isoformat(),
        "random_seed": RANDOM_SEED,
        "cutoffs": {
            "train_end_exclusive": TRAIN_END_DATE,
            "val_end_exclusive": VAL_END_DATE,
        },
        "split_counts": {
            "train": int(len(train_df)),
            "val_calibration": int(len(val_df)),
            "test": int(len(test_df)),
        },
        "dataset_fingerprint": {
            "posts_sha256_12": _file_sha256_short(posts_path),
            "timeseries_sha256_12": _file_sha256_short(ts_path),
        },
        "feature_version": "pit_v1",
        "num_features": len(feature_names),
        "calibration": {
            "nominal_coverage": 0.80,
            "empirical_test_coverage": empirical_coverage,
            "avg_interval_width_log": avg_interval_width_log,
            "q80_global_log": round(q80_global, 4),
            "q80_by_bucket_log": {k: round(v, 4) for k, v in q80_by_bucket.items()},
        },
        "validation_metrics": val_metrics,
        "test_metrics": test_metrics,
        "test_bucket_breakdown": bucket_breakdown,
        "test_category_breakdown": cat_breakdown,
        "training_runtime_sec": elapsed_sec,
        "caveats": [
            "Observed views are crawl-time snapshots (59 to 1,055 days post-upload), not fixed 30-day views.",
            "Creator fees and campaign conversions are not present in the dataset; fees are simulated.",
            "No crawl_date, likes, or future post/time-series data are used in pre-publication features.",
        ],
    }

    # Save model bundle & lightweight creator catalog
    artifact = {
        "model": best_model,
        "tfidf": tfidf,
        "svd": svd,
        "cat_enc": cat_enc,
        "feature_names": feature_names,
        "global_train_median": global_train_median,
        "q80_global": q80_global,
        "q80_by_bucket": q80_by_bucket,
        "metadata": metadata,
    }
    joblib.dump(artifact, models_dir / "influencer_intel.joblib", compress=3)

    catalog = _build_creator_catalog(posts, ts, feats)
    joblib.dump(catalog, models_dir / "creator_catalog.joblib", compress=3)

    (reports_dir / "metrics.json").write_text(json.dumps(metadata, indent=2), encoding="utf-8")

    # Charts
    _save_plots(test_metrics, bucket_breakdown, reports_dir)

    # Markdown evaluation summary
    md = [
        "# SpendWise AI — Influencer Intel Model Evaluation",
        "",
        f"- **Selected Model:** `{best_name}` (selected on chronological validation MAE)",
        f"- **Target:** `log1p(views)` ({TARGET_LABEL})",
        f"- **Cutoffs:** Train `< {TRAIN_END_DATE}` ({len(train_df):,}) | Val/Cal `{TRAIN_END_DATE}..{VAL_END_DATE}` ({len(val_df):,}) | Test `>= {VAL_END_DATE}` ({len(test_df):,})",
        f"- **Training Runtime:** {elapsed_sec}s (CPU-only)",
        "",
        "## Chronological Test Metrics",
        "| Model | MAE (log) | RMSE (log) | MedAE (log) | Spearman |",
        "|---|---|---|---|---|",
    ]
    for m_name, m_vals in test_metrics.items():
        md.append(
            f"| {m_name} | {m_vals['mae_log']} | {m_vals['rmse_log']} | {m_vals['medae_log']} | {m_vals['spearman']} |"
        )
    md += [
        "",
        "## Prediction Interval Calibration (Nominal 80%)",
        f"- Empirical test coverage: **{empirical_coverage:.2%}** (avg log-width: `{avg_interval_width_log}`)",
        "",
        "## Limitations & Caveats",
    ] + [f"- {c}" for c in metadata["caveats"]]
    (reports_dir / "evaluation_summary.md").write_text("\n".join(md), encoding="utf-8")

    print(f"Training & evaluation complete in {elapsed_sec}s. Test MAE ({best_name}): {test_metrics[best_name]['mae_log']}")
    return metadata


def _save_plots(test_metrics: dict, bucket_breakdown: dict, reports_dir: Path) -> None:
    names = list(test_metrics.keys())
    maes = [test_metrics[k]["mae_log"] for k in names]
    spearmans = [test_metrics[k]["spearman"] for k in names]

    fig, axes = plt.subplots(1, 2, figsize=(10, 4))
    axes[0].bar(names, maes, color=["#64748b", "#94a3b8", "#0f766e", "#0284c7"])
    axes[0].set_title("Test MAE (log1p views, lower is better)")
    axes[0].tick_params(axis="x", rotation=20)

    axes[1].bar(names, spearmans, color=["#64748b", "#94a3b8", "#0f766e", "#0284c7"])
    axes[1].set_title("Test Spearman Rank Correlation (higher is better)")
    axes[1].tick_params(axis="x", rotation=20)
    plt.tight_layout()
    plt.savefig(reports_dir / "model_comparison.png", dpi=150)
    plt.close(fig)

    if bucket_breakdown:
        b_names = list(bucket_breakdown.keys())
        covs = [bucket_breakdown[b]["coverage_80"] for b in b_names]
        fig2, ax2 = plt.subplots(figsize=(6, 4))
        ax2.bar(b_names, covs, color="#0f766e")
        ax2.axhline(0.80, color="#dc2626", linestyle="--", label="Nominal 80%")
        ax2.set_ylim(0, 1.0)
        ax2.set_title("80% Prediction Interval Coverage by History Bucket")
        ax2.legend()
        plt.tight_layout()
        plt.savefig(reports_dir / "calibration_coverage.png", dpi=150)
        plt.close(fig2)


if __name__ == "__main__":
    train_and_evaluate()
