# SpendWise AI — Backend & ML Pipeline

FastAPI backend, point-in-time feature pipeline, calibrated `HistGradientBoostingRegressor` (Influencer Intel), Trend Scout, Campaign Auditor, and deterministic INR budget optimizer.

## Setup (CPU-only)

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r src\backend\requirements.txt
```

## Reproduce Data Audit, Training & Evaluation

Place `posts.csv.gz` and `timeseries.csv.gz` in `data/raw/`, then run:

```powershell
.\.venv\Scripts\python.exe src\backend\scripts\audit_data.py
.\.venv\Scripts\python.exe src\backend\scripts\build_trend_stats.py
.\.venv\Scripts\python.exe src\backend\scripts\train_model.py
```

Outputs:
- `reports/generated/data_audit.json`, `reports/generated/data_audit.md`
- `reports/generated/metrics.json`, `reports/generated/evaluation_summary.md`
- `reports/generated/model_comparison.png`, `reports/generated/calibration_coverage.png`
- `models/influencer_intel.joblib`, `models/creator_catalog.joblib`, `models/trend_stats.joblib`

## Run Tests

```powershell
.\.venv\Scripts\python.exe -m pytest src\backend\tests -v
```

## Run API Server

```powershell
.\.venv\Scripts\python.exe -m uvicorn app.main:app --app-dir src\backend --host 127.0.0.1 --port 8000
```
