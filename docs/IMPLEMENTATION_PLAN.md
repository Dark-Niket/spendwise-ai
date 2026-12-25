# Implementation Plan — Two Developers

## Hardware-aware ownership

| Owner | Machine | Primary ownership | Avoid |
|---|---|---|---|
| Dev 1 | 8 GB RAM, Intel i5 10th gen | UX, React app, API integration, persistence, demo, GitHub repo/release | Large model training, huge embeddings, running multiple heavy services |
| Dev 2 | 16 GB RAM, Ryzen 5 5600H | Data audit, point-in-time features, ML training/evaluation, three agent services, model API | Rebuilding frontend or changing agreed API contracts without coordination |

Both machines should use CPU-first dependencies. Train offline on Dev 2's machine. Commit model code and small artifacts/metrics; use Git LFS or release assets only if a model artifact becomes too large. Never commit raw datasets if their licensing/size policy is uncertain; this kit includes them locally for the team.

## Work breakdown

### Phase 0 — Alignment and repository (2–3 hours)
**Dev 1**
- [ ] Create GitHub repository once using `gh`.
- [ ] Push this kit and establish `main`, `dev`, and branch protection if practical.
- [ ] Create issue/task labels and publish API contract.
- [ ] Create frontend skeleton and shared types.

**Dev 2**
- [ ] Clone repo after Dev 1 pushes.
- [ ] Create `feat/ml-pipeline` branch.
- [ ] Verify raw data files and produce schema/data audit report.
- [ ] Confirm model target and point-in-time rules with Dev 1 before implementation.

**Gate:** Both developers can run the starter app/repo and agree on request/response schemas.

### Phase 1 — Vertical skeleton (half day)
**Dev 1**
- [ ] Build responsive shell: campaign input, plan workspace, evidence drawer.
- [ ] Add typed API client and mock fixtures.
- [ ] Build loading, empty, error and demo states.

**Dev 2**
- [ ] Build FastAPI app skeleton and `/health`.
- [ ] Implement Pydantic schemas matching `docs/API_CONTRACT.md`.
- [ ] Add data loader and validation tests.

**Gate:** UI can call backend health and render one mock plan.

### Phase 2 — Data + trained model (1–2 days)
**Dev 2**
- [ ] Implement preprocessing script.
- [ ] Implement point-in-time joins and leakage tests.
- [ ] Build prior-post rolling features.
- [ ] Train recent-median baseline.
- [ ] Train first CPU-friendly model.
- [ ] Add chronological train/validation/test.
- [ ] Add calibration and interval generation.
- [ ] Save model and metrics.
- [ ] Expose `/agents/influencer-intel` and `/model/info`.

**Dev 1**
- [ ] Implement campaign brief form/chat-like composer.
- [ ] Implement creator recommendation cards with masked IDs.
- [ ] Implement allocation table/chart and confidence display.
- [ ] Implement evidence drawer and assumptions panel.
- [ ] Integrate Influencer Intel endpoint when ready.

**Gate:** A real model prediction appears in UI with range, provenance and caveat.

### Phase 3 — Remaining agents + decision engine (1 day)
**Dev 2**
- [ ] Trend Scout endpoint and tests.
- [ ] Campaign Auditor endpoint and tests.
- [ ] Decision engine combining scores, constraints and simulated fees.
- [ ] Plan endpoint and deterministic recalculation.

**Dev 1**
- [ ] Integrate all agents through one plan API.
- [ ] Add "Why this creator?" and "Why not this creator?" interactions.
- [ ] Add budget revision flow (e.g. ₹10 lakh → ₹6 lakh).
- [ ] Add before/after comparison and approve/save state.

**Gate:** All three agents visibly shape one unified plan.

### Phase 4 — Quality and judging polish (1 day)
**Dev 1**
- [ ] Responsive polish, accessibility, empty/error states.
- [ ] Seeded demo scenario.
- [ ] Export plan as PDF/CSV if time permits.
- [ ] Record 2-minute demo.

**Dev 2**
- [ ] Run baselines and final chronological evaluation.
- [ ] Produce calibration and category breakdowns.
- [ ] Run same-budget most-followed baseline backtest.
- [ ] Write limitations and reproducibility commands.
- [ ] Generate report charts/tables.

**Both**
- [ ] Integration test from natural-language brief to approved plan.
- [ ] Verify no numeric claims are fabricated.
- [ ] Review masked creator IDs and simulated-fee labels.
- [ ] Tag release and push all branches/changes.

## Small-task definition

Every task should be a PR-sized unit (ideally 1–4 hours), with:
- one owner,
- explicit files owned,
- acceptance criteria,
- tests or a screenshot,
- no unrelated refactors.

## Dependency order

`API contract → Backend skeleton + UI mock → Data pipeline → trained model endpoint → agents + optimizer → UI integration → evaluation → demo/report`

## Integration checkpoints

- Daily 10-minute sync: schema changes, blockers, next PR.
- Dev 2 must not rename response fields without updating API contract and notifying Dev 1.
- Dev 1 must not hardcode model scores or expected results in production components.
- Mock data belongs only in `src/frontend/src/mocks/` or test fixtures.
- Merge small PRs frequently; avoid one giant final merge.
