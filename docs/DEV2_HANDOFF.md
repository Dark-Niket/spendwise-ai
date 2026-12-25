# SpendWise AI — Developer 2 Handoff

## 1. Repository & Branch Setup
The GitHub repository is initialized and ready. Clone it and branch off `dev` (do **not** create a new repo or push directly to `main`/`dev`):

```bash
gh auth status
gh repo clone Dark-Niket/spendwise-ai
cd spendwise-ai
git switch -c feat/ml-pipeline origin/dev
```

> **Note:** Raw datasets (`data/raw/*.csv.gz`) and the problem statement PDF are gitignored. Copy your local `data/raw/posts.csv.gz` and `data/raw/timeseries.csv.gz` into `data/raw/` before running preprocessing.

## 2. Current Frontend Status (Dev 1)
- Frontend is implemented in `src/frontend/` (PR #1 open into `dev`: `https://github.com/Dark-Niket/spendwise-ai/pull/1`).
- Expected backend base URL: `http://127.0.0.1:8000` (configured via `VITE_API_BASE_URL`).
- CORS must allow `http://localhost:5173` and `http://127.0.0.1:5173`.
- Verified frontend commands:
  - `cd src/frontend && npm install && npm run dev`
  - `npm test` (4/4 Vitest tests passing)
  - `npm run typecheck`
  - `npm run build`

## 3. Required Backend Endpoints (`docs/API_CONTRACT.md`)
The frontend already calls these exact endpoints and schemas:
- `GET /health` → `200 OK` (`{"status": "ok"}`)
- `POST /api/v1/campaigns/plan` → returns `campaign_id`, `brief_summary`, `budget`, `recommendations[]`, `agent_summary`, `decision_explanation`, `comparison`, `data_notice`
- `POST /api/v1/campaigns/{campaign_id}/revise` → returns the same plan schema plus `revision: { previous_budget_inr, new_budget_inr, changes[] }`
- `GET /api/v1/campaigns/{campaign_id}`
- `GET /api/v1/model/info`
- `POST /api/v1/agents/influencer-intel/predict`
- `POST /api/v1/agents/trend-scout/analyze`
- `POST /api/v1/agents/campaign-auditor/audit`

## 4. Dev 2 Priorities (`docs/TASK_BOARD.md` & `prompts/DEV2_ANTIGRAVITY_MASTER_PROMPT.md`)
1. **D2-01 – D2-03:** Audit `posts.csv.gz` & `timeseries.csv.gz`, build point-in-time feature pipeline (strictly before upload date; never use `crawl_date` or post-upload snapshots as inference features), and write leakage tests.
2. **D2-04 – D2-07:** Train recent-median baseline and CPU-friendly `HistGradientBoostingRegressor` / `RandomForestRegressor` in `src/backend/`, evaluate chronologically, and calibrate `low` / `point` / `high` prediction intervals.
3. **D2-08 – D2-11:** Implement Influencer Intel, Trend Scout, Campaign Auditor, deterministic budget optimizer, and FastAPI endpoints matching `docs/API_CONTRACT.md`.
4. **D2-12:** Save reproducible model evaluation artifacts/metrics in `models/` and `reports/generated/`.

## 5. Coordination Rules
- Use masked creator IDs (`Creator-012`), never real creator names.
- Mark simulated fees (`fee_status: "simulated"`) and label `predicted_views.target_label` as `"historical crawl-snapshot view proxy"` (never 30-day guaranteed views).
- Do not rename fields in `docs/API_CONTRACT.md` without updating the contract and notifying Dev 1.
- Push small commits to `feat/ml-pipeline` and open a PR into `dev` when ready for end-to-end integration.
