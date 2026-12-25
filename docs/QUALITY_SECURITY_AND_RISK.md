# Quality, Security and Risk Register

| Risk | Why it matters | Mitigation |
|---|---|---|
| Target leakage | Inflated evaluation and invalid future predictions | Chronological split; point-in-time features; leakage tests |
| Crawl-time target age varies | Model may learn exposure duration rather than creator ability | Explicit target caveat; age sensitivity analysis; never call it 30-day views |
| Creator IDs are identifiable within dataset | Submission may expose public-account identities | Mask IDs in UI, report and video |
| Anomaly interpreted as fraud | Harmful unsupported accusation | Use review language; explain signals; human review |
| Simulated creator fees | False financial precision | Label every fee as simulated; allow scenario editing |
| LLM invents metrics | Untrustworthy recommendation | Numeric calculations only from backend; evidence-grounded explanation |
| LLM provider unavailable | Demo failure | Deterministic parser and templated explanations fallback |
| 8 GB laptop memory pressure | Dev 1 cannot run training + UI + API | Train offline on Dev 2; CPU-light inference; avoid large models |
| Dependency installation failures | Integration delay | Pin versions; minimal stack; clean-install test |
| Overfitted hackathon demo | One scenario works, others fail | Test multiple briefs and budget changes |
| Licensing/source uncertainty | Dataset use may be restricted | Verify provenance/license before public redistribution |

## Definition of done

- [ ] Fresh clone setup works from README.
- [ ] Backend starts with no API key.
- [ ] Frontend starts and connects to backend.
- [ ] Missing/invalid input handled clearly.
- [ ] Model artifact can be reproduced from scripts.
- [ ] Chronological metrics and baselines saved.
- [ ] Budget always reconciles and never exceeds requested amount.
- [ ] Every simulated figure is labelled.
- [ ] Agent disagreement is visible and explained.
- [ ] Creator identifiers masked in deliverables.
- [ ] No secrets or local environment files in Git history.
- [ ] Demo follows the complete manager journey.
