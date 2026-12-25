# Project Blueprint

## 1. Product definition

**SpendWise AI** is a creator campaign planning co-pilot, not a creator directory. Its primary output is a budget allocation decision with evidence, confidence, trade-offs and a revision loop.

### Core user journey

1. Manager enters a short campaign brief and budget in natural language.
2. System extracts goal, product, audience, geography (if stated), category, preferred outcomes, constraints and budget.
3. System identifies missing information only when it could materially change the plan. Otherwise it proceeds with clearly stated assumptions.
4. Three agents independently return structured evidence.
5. Decision engine combines their evidence and creates a constrained budget allocation.
6. Manager asks "Why not this creator?", "What if we remove Creator 3?" or "Cut budget to ₹6,00,000".
7. System recomputes the plan and explains what changed.
8. Manager approves, saves or exports the plan.

## 2. Three agents

### A. Trend Scout

**Question:** Which topics/categories appear to be gaining momentum?

Inputs:
- Historical post upload dates, category and tags.
- Historical creator time-series snapshots where useful.
- A campaign's extracted product/audience context.

Prototype method:
- Normalize tags and map them to topic clusters using deterministic text normalization / TF-IDF clustering or a transparent keyword taxonomy.
- Aggregate post counts and observed views by week.
- Estimate momentum using recent-vs-prior-window change and a smoothed trend.
- Return topic, momentum score, evidence window, sample size and confidence.
- If the dataset cannot support a specific niche (e.g. sunscreen), say so; do not pretend the historical categories prove product demand.

### B. Influencer Intel — the mandatory trained model

**Question:** How might a creator's next post perform relative to their own usual posts and comparable posts?

Inputs available before the historical post:
- Creator's prior post history only.
- Prior time-series snapshot strictly before upload date.
- Post title/tags/category/duration as content metadata. For a real future campaign, these are planned content descriptors, not guaranteed facts.
- Calendar features derived from upload date.

Training target:
- Define a defensible target based on `posts.views` crawl-time snapshot. Prefer a transparent log-view target and report exposure-time confounding; optionally build an age-normalized proxy as a separate experiment, clearly labelled as a proxy, never as measured 30-day views.
- Never use `crawl_date`, future time-series rows, post likes (if unavailable at planning time), or any post's future outcomes as inference features.
- For a historical backtest, all creator-history features must be generated using only rows strictly before the target post's upload date.

Recommended baseline/model sequence:
1. Creator recent median / trimmed mean from prior posts.
2. Category median baseline.
3. CPU-friendly `HistGradientBoostingRegressor` or `RandomForestRegressor` on structured features plus TF-IDF title/tags. Compare a simple CatBoost/LightGBM only if install and runtime are reliable.
4. Estimate uncertainty using chronological validation residuals (conformal residual interval or quantile models). Calibrate intervals on a held-out chronological calibration period.
5. Predict expected log views / view potential and transform carefully. UI must state this is a historical-snapshot proxy, not guaranteed campaign reach.

The model must be trained on real rows from the supplied posts dataset. Prompting an LLM is not training.

### C. Campaign Auditor

**Question:** Are the signals internally consistent and suitable enough to consider?

Signals:
- Sudden deviations from a creator's own historical view/like patterns.
- Unusually repetitive metadata or suspiciously inconsistent time-series deltas.
- Sparse history / missing data / category mismatch.
- Engagement proxy (likes/views) with missingness and snapshot caveat.
- Brand suitability based on transparent category/tag inclusion and exclusion rules.

Output:
- `risk_level`: low / review / high-review (avoid "fraud" wording).
- `reasons[]`, `evidence[]`, `data_quality[]`.
- `limitations`: anomaly is not proof of manipulation.
- Never accuse or label an individual creator fraudulent.

## 3. Decision engine

A deterministic optimizer must own all numeric allocation. LLM may explain, but cannot invent or alter figures.

For each candidate creator, calculate:
- predicted performance (from Influencer Intel),
- uncertainty / confidence width,
- trend relevance,
- suitability,
- audit risk penalty,
- diversity contribution,
- simulated fee per deliverable,
- expected posts / deliverables.

Use a transparent utility score, e.g.:

`utility = performance_norm * relevance * suitability * confidence_factor * audit_factor`

Then solve a simple budget-constrained allocation:
- Spend cannot exceed manager budget.
- Each selected creator must have at least one deliverable.
- Optional maximum share per creator to diversify.
- Optional minimum reserve.
- Simulated fees are labelled and configurable.
- Compare against a most-followed baseline under the same assumed prices and budget.

Avoid presenting utility as a scientific truth; expose its components and weights.

## 4. Disagreement resolution

Example: Trend Scout says a niche is rising, but Campaign Auditor flags weak or anomalous evidence.

Resolution policy:
1. Auditor does not automatically veto; it reduces confidence or marks for review.
2. Influencer Intel supplies performance estimate and interval.
3. Trend Scout supplies relevance/momentum evidence.
4. Decision engine applies predeclared weights and constraints.
5. If uncertainty or risk crosses a threshold, show "needs review" or diversify rather than silently selecting.
6. UI explains the disagreement and its effect on allocation.

## 5. System architecture

```text
React + TypeScript UI
        |
        v
FastAPI application
        |
        +--> Campaign brief parser (LLM adapter + deterministic fallback)
        |
        +--> Agent orchestrator
        |       +--> Trend Scout
        |       +--> Influencer Intel (trained model artifact)
        |       +--> Campaign Auditor
        |
        +--> Decision / budget optimizer
        |
        +--> Explanation composer (evidence-grounded templates / optional LLM)
        |
        +--> SQLite campaign/session store
```

### Suggested repository layout

```text
src/
  backend/
    app/
      api/
      agents/
      core/
      data/
      models/
      services/
      schemas/
      main.py
    scripts/
    tests/
  frontend/
    src/
      components/
      features/campaign/
      lib/
      pages/
      types/
data/
  raw/
  processed/
models/
reports/
docs/
tests/
```

## 6. Core interface

The landing/workspace should have:
- Campaign brief composer (large natural-language input).
- Budget chip and inferred campaign brief.
- "Generate plan" primary action.
- One consolidated plan view, not three disconnected dashboards.
- Creator allocation cards with masked IDs.
- Expected performance ranges and confidence labels.
- Agent evidence drawer showing what each agent contributed.
- Budget allocation chart and remaining budget.
- "Ask about this plan" revision box.
- Before/after comparison when plan changes.
- Approve / save / export action.

## 7. Non-functional requirements

- Runs on CPU-only laptops; no GPU required.
- Model inference under a few seconds for a small candidate set.
- Training is an offline command, not performed on app startup.
- No hardcoded API keys.
- Graceful fallback when LLM unavailable.
- Every metric carries source/provenance and a label for simulated values.
- No creator names in screenshots/reports; use masked IDs.
- Reproducible random seeds and saved evaluation artifacts.
