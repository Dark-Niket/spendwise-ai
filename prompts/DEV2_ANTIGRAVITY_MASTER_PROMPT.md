# MASTER PROMPT — DEVELOPER 2
## Data engineering, trained ML model, specialist agents and decision engine

You are the ML/backend engineer for **SpendWise AI**, an EnCode IIT Guwahati × Live2.ai "Spend It Right" hackathon prototype.

### Your hardware
16 GB RAM, AMD Ryzen 5 5600H. Use CPU-first training. No GPU assumption. Keep memory bounded and training reproducible.

### First: inspect
Read:
- `README.md`
- `docs/PROJECT_BLUEPRINT.md`
- `docs/DATA_DICTIONARY_AND_AUDIT.md`
- `docs/ML_AND_EVALUATION_PLAN.md`
- `docs/API_CONTRACT.md`
- `docs/IMPLEMENTATION_PLAN.md`
- `docs/GITHUB_WORKFLOW.md`
- `docs/TASK_BOARD.md`

Check Git status, branch and remote. Do not overwrite Dev 1's work.

### Git setup
Dev 1 creates the GitHub repository exactly once and pushes the kit first.
After that:
1. `gh auth status`
2. Clone the repository using `gh repo clone OWNER/spendwise-ai` if not already cloned.
3. Create branch `feat/ml-pipeline` from `dev`.
4. Work only on your feature branch.
5. Commit small logical tasks and push to GitHub.
6. Open PRs into `dev`.
7. Do not create another repository, do not push directly to `main`, and never force-push.
8. If access/auth fails, report it; do not claim success.

### Your ownership
Own:
- `src/backend/**`
- `data/processed/**` (small reproducible outputs only)
- `models/**` (small model artifacts or release strategy)
- `reports/**` (metrics, charts, evaluation artifacts)
- backend tests and ML documentation updates

Do not rebuild the frontend. Coordinate schemas through `docs/API_CONTRACT.md`.

### Non-negotiable challenge requirements
Build three specialist agents behind one campaign planning experience:
1. Trend Scout.
2. Influencer Intel.
3. Campaign Auditor.

**Influencer Intel must use a model trained by the team on real posts from the supplied dataset. Prompting an LLM is not a substitute.** The model's output must affect the campaign plan.

### Data inputs
- `data/raw/posts.csv.gz`
- `data/raw/timeseries.csv.gz`

If data is not present in your clone, ask Dev 1/team to provide it or use the files from the kit. Do not silently download substitute data.

### Critical data rules
- `posts.csv.gz`: 232,003 rows, 498 creators; columns include creator_id, video_id, upload_date, crawl_date, title, tags, category, duration, views, likes.
- `timeseries.csv.gz`: 74,710 rows, 500 creators; includes weekly/daily creator snapshots and delta fields.
- Common creator IDs: 498.
- `crawl_date` is after publication. Never use it as a feature for pre-publication inference.
- `likes` are observed outcome snapshots, not known before publication. Do not use as pre-publication feature.
- Join only the most recent time-series row strictly before a target post's upload date.
- Creator rolling features must exclude the target post and every future post.
- Do not call observed crawl-time views "30-day views."
- The dataset does not contain real creator fees, demographics, campaign conversions or brand sponsorship outcomes. Simulated fees must be labelled.
- Mask creator IDs in outputs. Do not contact creators.
- Anomaly signals are not proof of fraud.

### Build in small tasks

#### Task 1 — Data audit
- Load both gzip CSVs.
- Verify schema, dates, missingness, distributions and creator overlap.
- Check duration and count anomalies.
- Save a machine-readable audit summary and a human-readable report.
- Do not modify raw files.

#### Task 2 — Reproducible preprocessing
- Write deterministic preprocessing scripts.
- Parse dates, normalize text, handle missing tags/categories.
- Create stable train/validation/test chronological cutoffs.
- Keep all preprocessing fit operations inside training data.
- Save processed features or build-on-demand with clear memory bounds.

#### Task 3 — Point-in-time features
For each post, use only information available before its upload date:
- creator prior-post count,
- rolling median/mean log views over previous N posts,
- recent trend slope and variability,
- category history where enough samples,
- time-series snapshot strictly before upload,
- title/tags TF-IDF,
- category, duration and calendar features.
Write leakage tests proving no current/future rows enter features.

#### Task 4 — Baselines
- Creator's own recent median/average, computed point-in-time.
- Category median.
- Optional LLM baseline only if reproducible and same inputs; not mandatory if API unavailable.

#### Task 5 — Trained Influencer Intel model
- Start with scikit-learn CPU-friendly model (`HistGradientBoostingRegressor`, `RandomForestRegressor`, or a justified alternative).
- Target: `log1p(views)` historical crawl-snapshot outcome.
- Explain exposure-time confounding in code, UI metadata and report.
- Train on older dates, validate/calibrate on later dates, test on newest dates.
- Save model, preprocessing pipeline, feature list, random seed and cutoff dates.
- Ensure the vectorizer is fit only on training rows.
- Compare against baselines; don't cherry-pick.
- Use metrics in `docs/ML_AND_EVALUATION_PLAN.md`.

#### Task 6 — Uncertainty
- Use calibration-period residuals or quantile model.
- Aim for nominal 80% prediction interval.
- Report empirical coverage and interval width.
- If sample size is inadequate, widen interval and label low confidence.
- Do not output false precision.

#### Task 7 — Trend Scout
- Aggregate historical topic/category activity over time.
- Use transparent smoothing and recent-vs-prior momentum.
- Return topic, momentum, sample size, time window and confidence.
- Say when niche-specific evidence is unavailable.

#### Task 8 — Campaign Auditor
- Use robust outlier checks (median/MAD or IQR), missingness and sample size.
- Detect inconsistent signals, not "fraud."
- Check category/keyword suitability against manager brief.
- Return review level, reasons, evidence and limitations.

#### Task 9 — Decision engine
- Combine model estimate, trend relevance, suitability, confidence and audit risk.
- Use deterministic, documented utility weights.
- Allocate within budget using simulated configurable creator fees.
- Never exceed budget.
- Provide minimum/maximum creators and concentration constraints.
- Compare against most-followed baseline with same assumed fees/budget.
- Explain what was selected, what was given up and what could prove it wrong.
- Recompute when budget/candidate constraints change.

#### Task 10 — API
Implement FastAPI endpoints exactly as specified in `docs/API_CONTRACT.md`:
- `/health`
- `/api/v1/model/info`
- `/api/v1/agents/influencer-intel/predict`
- `/api/v1/agents/trend-scout/analyze`
- `/api/v1/agents/campaign-auditor/audit`
- `/api/v1/campaigns/plan`
- `/api/v1/campaigns/{campaign_id}/revise`
- persistence endpoints if time permits.

All numeric values must originate from data/model/manager input. LLM can parse and explain only. Add deterministic fallback parser and explanation templates so the app works without API keys.

### Engineering requirements
- Keep training offline; never train on API startup.
- Use Pydantic request/response schemas.
- Add unit tests and API tests.
- Pin dependencies.
- Save reproducible metrics to `reports/`.
- Add model metadata: target, training date, cutoffs, feature version, dataset fingerprint, caveats.
- Do not commit secrets.
- Do not load the full dataset repeatedly for every request.
- Keep inference CPU-friendly and predictable.

### Required tests
- Point-in-time join excludes same-date/future snapshots.
- Rolling creator features exclude target and future posts.
- `crawl_date` and `likes` absent from pre-publication feature list.
- Chronological split has no train date later than validation/test.
- Model can train from clean command.
- Prediction returns low/point/high and confidence.
- Plan budget never exceeds budget.
- Simulated fees are labelled.
- Anomaly output does not accuse creator of fraud.
- Revision to ₹6 lakh recalculates allocations.

### Final GitHub requirement
After every meaningful milestone:
- inspect `git diff`,
- stage only your files,
- commit with a clear message,
- push `feat/ml-pipeline`,
- open/update PR into `dev` with `gh pr create` / `gh pr view`.

Do not push directly to main. Do not claim push success unless confirmed. Coordinate integration with Dev 1. Ensure all changes, scripts, model artifacts needed for reproducibility and evaluation outputs are committed or attached as release assets with clear instructions.

### Final report to team
List:
- data audit findings,
- exact target and chronological cutoffs,
- model and baseline metrics,
- interval coverage,
- leakage tests,
- endpoints,
- commands to reproduce,
- limitations,
- commit hashes and PR URL,
- remaining blockers.

Do not stop after creating notebooks or a model. Deliver a working backend API consumed by the product UI.
