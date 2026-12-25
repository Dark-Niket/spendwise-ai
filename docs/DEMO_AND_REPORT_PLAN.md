# Demo and Submission Plan

## Two-minute demo storyboard

**0:00–0:15 — The problem**  
A brand manager has ₹10 lakh and needs a creator campaign for a sunscreen launch. Searching spreadsheets and guessing is slow.

**0:15–0:35 — Natural-language brief**  
Enter the brief in one or two sentences. SpendWise extracts the objective and states assumptions without forcing a long filter form.

**0:35–1:00 — Three agents work together**  
Show Trend Scout's historical topic momentum, Influencer Intel's trained prediction range, and Campaign Auditor's review signals. Emphasize one unified recommendation, not three separate reports.

**1:00–1:25 — Explain the allocation**  
Show masked creator IDs, simulated fees, budget split, expected historical-snapshot performance range, confidence, reasons, and trade-offs.

**1:25–1:45 — Challenge the system**  
Ask "Why not Creator 4?" then "Cut the budget to ₹6 lakh." Show a real backend recalculation and before/after plan.

**1:45–2:00 — Trust and close**  
Show model evaluation against baselines, interval calibration and the historical data caveat. Close on an approved plan.

## Five-page report outline

1. **Problem and solution:** challenge, user journey, architecture.
2. **Data:** dataset description, provenance, cleaning, limitations and privacy.
3. **Model:** target, features, chronological split, baselines and uncertainty.
4. **Results:** MAE/RMSE/rank correlation, interval coverage, category breakdown, budget backtest.
5. **System and limitations:** three agents, disagreement resolution, simulated fees, known failures, reproducibility.

Do not fill the report with fabricated numbers. Generate tables and charts from saved evaluation outputs.

## Judge-facing proof points

- Trained model artifact and reproducible training command.
- Chronological test rather than random split.
- Comparison with creator recent average and optional LLM baseline.
- Nominal 80% interval coverage check.
- Same-budget most-followed creator comparison.
- One natural-language brief to approved plan.
- A visible revision after user pushback.
- Explicit evidence, trade-offs and failure modes.
