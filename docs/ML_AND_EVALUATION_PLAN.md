# ML and Evaluation Plan

## 1. Model objective

The mandatory trained model is Influencer Intel. It must learn from real post records and demonstrably affect the recommended plan.

**Recommended first target:** `log1p(views)` as the historical crawl-snapshot outcome. This is a proxy for observed historical post performance, not a guaranteed future reach estimate or fixed 30-day view count. Include the crawl-age caveat prominently in the UI and report.

Optionally compare an age-normalized proxy, but do not imply it is ground-truth 30-day performance.

## 2. Feature engineering

For each target post, build features without future leakage:

### Post descriptors
- Category one-hot / ordinal encoding.
- Title and tags TF-IDF (fit vectorizer on training data only).
- Duration, with outlier handling.
- Upload month / day-of-week if supported by parsed date.

### Creator history
For prior posts only:
- Number of prior posts.
- Median and mean log views over previous 5/10/20 posts.
- Median recent views by category, if enough samples.
- Recent trend slope.
- Variability / interquartile range.
- Historical post frequency.

### Time-series context
Join latest snapshot strictly before upload:
- `log1p(views)`, `log1p(subs)`.
- `log1p(max(delta_views, 0))`, `log1p(max(delta_subs, 0))`.
- `videos`, `delta_videos`, elapsed time since snapshot.
- Missing-join indicator.

Avoid follower/subscriber count if no pre-publication snapshot exists; do not backfill from future.

## 3. Evaluation design

Use chronological cutoffs based on upload date, chosen after inspecting row counts:
- Earliest ~70% of dates: train.
- Next ~15%: validation / calibration.
- Latest ~15%: final test.
Keep exact cutoffs in `reports/metrics.json`.

Compare:
1. Creator recent median baseline (computed point-in-time).
2. Category median baseline.
3. Optional LLM guess baseline using exactly the same available inputs, if practical and reproducible.
4. Trained model.

Report:
- MAE and RMSE in log space.
- Median absolute error.
- Spearman rank correlation for ranking.
- Performance by category and creator-history availability.
- Prediction interval coverage and average width.
- Calibration results for nominal 80% intervals.
- Runtime and memory requirements.

Do not claim success based only on random split metrics. Do not tune on final test.

## 4. Uncertainty

Preferred prototype:
- Train model on train partition.
- Compute absolute residuals on later calibration partition.
- Set a global or category-specific conformal residual quantile for nominal 80% intervals.
- Clamp lower bound to valid non-negative view range after inverse transform.
- Show interval as a historical outcome range and confidence label.
- If sample count is small, widen interval and label low confidence.

The range is calibrated only for the historical data distribution and may not transfer to modern platforms/campaigns.

## 5. Trend Scout

- Normalize tags (lowercase, trim, remove empty/common tokens).
- Build weekly topic/category counts and observed views.
- Use smoothed recent-vs-previous-window growth or a simple linear trend / exponential smoothing.
- Minimum sample threshold; low sample => low confidence.
- Return evidence window and number of posts.
- Avoid causal statements ("this trend will go viral"); use "historical momentum signal".

## 6. Campaign Auditor

- Compare creator's historical post outcomes to their own past distribution.
- Flag extreme deviations using robust median/MAD or IQR rules.
- Check missingness, low sample size, category consistency and metadata repetition.
- Keep risk signals interpretable and non-accusatory.
- Provide reasons and evidence. Anomaly does not prove manipulation.

## 7. Plan backtest

For each chronological test period:
- Build candidate set using only historical information available before each test post.
- Run model predictions.
- Use the same simulated fee assumptions for SpendWise and most-followed baseline.
- Allocate same total budget.
- Compare realized outcomes on later posts.
- Document that creator fees are simulated, not observed.
- Avoid comparing plans if candidates or labels are not point-in-time comparable.

## 8. Acceptance gates

- Model trains from a clean command on CPU.
- Test data is never used for fitting/vectorizer/calibration.
- Model output changes when model weights are replaced by a baseline or test fixture.
- Predictions have low/high range and sample-based confidence.
- Metrics and plots are saved reproducibly.
- The plan changes when model predictions change.
- Report explicitly lists limitations and failures.
