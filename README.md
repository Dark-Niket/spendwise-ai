# SpendWise AI — Creator Campaign Planning Copilot

**Hackathon:** EnCode IIT Guwahati × Live2.ai — "Spend It Right"  
**Product thesis:** A brand manager describes a campaign in plain language; SpendWise AI turns that goal into an explainable, revisable creator allocation plan.

> This repository is a build kit and implementation specification. The application, trained model, and measured results must be built and validated by the team. Do not claim model accuracy or business outcomes until reproduced from the supplied datasets.

## The challenge

Build one coherent co-pilot backed by three specialist agents:

1. **Trend Scout** — estimates which content topics/categories are gaining momentum.
2. **Influencer Intel** — uses a model trained by the team on real historical posts to estimate likely creator-post performance with a low-to-high range.
3. **Campaign Auditor** — flags unusual or unreliable signals and checks brand/category suitability without accusing creators of fraud.

A campaign decision engine reconciles these outputs, allocates a user-provided budget, explains trade-offs, and updates the plan when the manager challenges it.

## Dataset audit

The supplied files are copied into `data/raw/`.

| File | Rows | Columns | Creator IDs | Date range |
|---|---:|---:|---:|---|
| `posts.csv.gz` | 232,003 | 10 | 498 | 2017-01-01 to 2019-08-31 upload dates |
| `timeseries.csv.gz` | 74,710 | 10 | 500 | 2016-02-01 to 2019-09-30 |

The files share 498 creator IDs. `posts.csv.gz` has 13,172 missing tags and 5,526 missing likes. Two post categories are missing. There are no exact duplicate rows in either file.

**Critical data caveat:** `posts.views` and `posts.likes` are historical crawl-time snapshots, not post-age-standardized outcomes or verified 30-day outcomes. `crawl_date` is after upload and cannot be used as a feature for a decision made before publication. The team must define the prediction target honestly, document exposure-time limitations, and avoid claiming a 30-day forecast from these fields.

See `docs/DATA_DICTIONARY_AND_AUDIT.md` and `docs/ML_AND_EVALUATION_PLAN.md`.

## Recommended stack

- Frontend: React + TypeScript + Vite; responsive desktop-first interface.
- Backend: Python 3.11+ and FastAPI.
- ML: pandas, NumPy, scikit-learn, joblib; start with CPU-friendly models.
- Storage: SQLite for campaign sessions and saved plans.
- Charts: Recharts or equivalent lightweight chart library.
- LLM: optional provider adapter for natural-language parsing/explanations. A deterministic parser must work when no API key is configured. The LLM must never invent metrics.

Do not introduce Docker, a vector database, a GPU requirement, or a multi-agent framework unless a measured need justifies it.

## Quick start (target commands)

The build agents should update this section with commands that actually work after implementation.

```bash
# Backend
cd src/backend
python -m venv .venv
# Windows: .venv\Scripts\activate
# Linux/macOS: source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000

# Frontend (second terminal)
cd src/frontend
npm install
npm run dev
# Verify frontend tests, types, and production build:
npm test
npm run typecheck
npm run build
```

Expected local URLs: frontend `http://localhost:5173`, API `http://127.0.0.1:8000`, API docs `/docs`.

## Team split

- **Developer 1 (8 GB RAM, i5 10th gen):** Product UI, campaign workflow, API integration, persistence, demo polish, repository owner and release integrator. Must use mocked API responses only until contracts are ready.
- **Developer 2 (16 GB RAM, Ryzen 5 5600H):** Dataset audit, feature engineering, trained Influencer Intel model, Trend Scout, Campaign Auditor, evaluation and model-serving endpoints.

Exact work packages and acceptance criteria: `docs/IMPLEMENTATION_PLAN.md`.

## Git workflow

Developer 1 creates the GitHub repository once using `gh`. Developer 2 clones it and works on a separate branch. Never let both developers create competing repositories or push directly to `main`.

See `docs/GITHUB_WORKFLOW.md` and the individual prompts in `prompts/`.

## Required deliverables

- Working web prototype from campaign goal to editable/approvable plan.
- Reproducible trained model and chronological evaluation.
- Report (maximum 5 pages) covering data, model, evaluation and limitations.
- Two-minute demo video.
- GitHub repository with setup, architecture and reproducibility instructions.

## Responsible use

Use public creator data only. Mask creator IDs/names in submitted screens and reports. Do not contact creators. Anomaly flags are review signals, not allegations. Simulated creator fees and campaign costs must be visibly labelled as simulated. Do not present historical dataset predictions as current market facts.
