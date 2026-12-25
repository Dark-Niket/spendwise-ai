from __future__ import annotations

from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[4]
DATA_RAW_DIR = REPO_ROOT / "data" / "raw"
DATA_PROCESSED_DIR = REPO_ROOT / "data" / "processed"
MODELS_DIR = REPO_ROOT / "models"
REPORTS_DIR = REPO_ROOT / "reports" / "generated"

POSTS_RAW_PATH = DATA_RAW_DIR / "posts.csv.gz"
TIMESERIES_RAW_PATH = DATA_RAW_DIR / "timeseries.csv.gz"

CORS_ORIGINS = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]

RANDOM_SEED = 42
TARGET_LABEL = "historical crawl-snapshot view proxy"

TRAIN_END_DATE = "2019-01-01"  # train: upload_dt < 2019-01-01 (~70%)
VAL_END_DATE = "2019-05-01"    # val/cal: 2019-01-01 <= upload_dt < 2019-05-01 (~15%); test: >= 2019-05-01 (~15%)
