# Data Dictionary and Audit

## `posts.csv.gz`

Observed columns:
| Column | Meaning | Notes / safe use |
|---|---|---|
| creator_id | Creator identifier | Mask in public-facing outputs. |
| video_id | Post/video identifier | Use as row key; do not expose unnecessarily. |
| upload_date | Post publication date | Primary chronological split key. |
| crawl_date | Time the row was crawled | Post-outcome snapshot timestamp; **not an inference feature** for pre-publication planning. |
| title | Video title | Text feature; may not represent a planned future post. |
| tags | Comma-separated tags | Text feature; 13,172 missing. |
| category | Broad content category | Two missing. |
| duration | Video duration (integer) | Validate units/range before use. |
| views | Observed views at crawl | Target candidate; not a 30-day outcome. |
| likes | Observed likes at crawl | 5,526 missing; not safe as pre-publication feature. |

Observed facts:
- 232,003 rows; 10 columns; 498 creator IDs.
- Upload dates: 2017-01-01 through 2019-08-31.
- No exact duplicate rows found.
- Views: median 10,349; 90th percentile ~326,458; 99th percentile ~4.02M; maximum ~277.15M. Heavy-tailed; use log transform and robust metrics.
- Likes missing in 5,526 rows; tags missing in 13,172 rows.

## `timeseries.csv.gz`

| Column | Meaning | Safe use |
|---|---|---|
| category | Creator category | Category context. |
| datetime | Snapshot date/time | Join only latest row strictly before target upload. |
| views | Cumulative creator views snapshot | Historical creator context. |
| delta_views | Change in creator views | Historical growth feature, if row predates upload. |
| subs | Cumulative subscribers snapshot | Historical context. |
| delta_subs | Change in subscribers | Historical growth feature, if row predates upload. |
| videos | Cumulative videos | Historical context. |
| delta_videos | Change in videos | Historical activity. |
| activity | Activity field | Meaning/range needs validation before semantic interpretation. |
| creator_id | Creator identifier | Join key. |

Observed facts:
- 74,710 rows; 10 columns; 500 creator IDs.
- Dates: 2016-02-01 through 2019-09-30.
- No exact duplicate rows found.
- 498 creator IDs overlap with posts; two time-series-only creators.
- Rows per creator: median 156, minimum 21, maximum 192.

## Critical leakage and validity rules

1. **Chronological evaluation:** Train on older upload dates, validate on later dates, test on the newest holdout. Do not randomly split posts.
2. **Point-in-time creator features:** For each post, join only the latest time-series record with `datetime < upload_date`. Never join the latest row globally.
3. **Prior-post features:** Compute creator rolling statistics using only earlier posts. Shift before rolling; never include the current post.
4. **Do not use `crawl_date` as a model feature.** It is not known at campaign planning time.
5. **Do not use likes as a pre-publication feature.** It is an outcome snapshot. It can be used for retrospective audit only if clearly separated.
6. **Exposure-time limitation:** The views target is measured at crawl time, with varying post ages. Report this limitation. Do not call it 30-day views.
7. **Potential alternative target:** Explore a views-per-day or age-adjusted proxy using `(crawl_date - upload_date)` for retrospective analysis only. This proxy is not an observed fixed-window outcome and must be labelled as such.
8. **No invented fields:** Creator fee, campaign fit, audience demographics, brand conversion, geography and sponsorship outcomes are not present. Simulate fees and label them. Do not claim audience demographics.
9. **Creator privacy:** Mask creator IDs in UI, screenshots, reports and demo. Do not contact creators.
10. **Anomaly language:** Use "unusual pattern — review recommended", never "fake" or "fraudulent" as a conclusion.

## Initial data preparation checklist

- [ ] Read compressed CSVs with pandas and verify schema.
- [ ] Parse dates and validate ordering.
- [ ] Check impossible/negative counts and extreme durations.
- [ ] Normalize missing tags/category and text encodings.
- [ ] Deduplicate by `video_id` if necessary (document any action).
- [ ] Inspect creator-level coverage and post-count imbalance.
- [ ] Build point-in-time joins.
- [ ] Save processed data with a reproducible script; do not commit huge intermediate files unless necessary.
- [ ] Record dataset provenance and license/source if known. The provided files do not, by themselves, establish a complete public-source license; verify before submission.
