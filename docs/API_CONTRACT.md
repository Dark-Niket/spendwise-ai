# API Contract (v1)

All numeric outputs must include provenance and label simulated assumptions. Keep this contract stable between developers.

## `POST /api/v1/campaigns/plan`

Request:
```json
{
  "brief": "Launching sunscreen for college students; prioritize reach and engagement.",
  "budget_inr": 1000000,
  "constraints": {
    "max_creator_share": 0.35,
    "min_creators": 3,
    "max_creators": 8,
    "excluded_categories": [],
    "preferred_categories": ["Howto & Style", "Education"]
  },
  "revision_instruction": null
}
```

Response:
```json
{
  "campaign_id": "uuid",
  "brief_summary": {
    "product": "sunscreen",
    "audience": "college students",
    "objectives": ["reach", "engagement"],
    "assumptions": ["Audience geography not specified"]
  },
  "budget": {
    "requested_inr": 1000000,
    "allocated_inr": 960000,
    "remaining_inr": 40000,
    "currency": "INR",
    "fee_status": "simulated"
  },
  "recommendations": [
    {
      "creator_ref": "Creator-012",
      "masked_creator_id": "Creator-012",
      "category": "Howto & Style",
      "allocation_inr": 240000,
      "assumed_fee_per_post_inr": 80000,
      "deliverables": 3,
      "predicted_views": {
        "low": 12000,
        "point": 19000,
        "high": 31000,
        "target_label": "historical crawl-snapshot view proxy"
      },
      "confidence": "medium",
      "suitability_score": 0.82,
      "trend_signal": "positive",
      "audit": {
        "risk_level": "review",
        "reasons": ["Limited recent history"]
      },
      "why_selected": ["Strong recent creator baseline", "Relevant historical topic signal"],
      "tradeoffs": ["Wider uncertainty interval than the top-ranked candidate"]
    }
  ],
  "agent_summary": {
    "trend_scout": {"status": "complete", "summary": "..."},
    "influencer_intel": {"status": "complete", "summary": "..."},
    "campaign_auditor": {"status": "complete", "summary": "..."}
  },
  "decision_explanation": {
    "why_this_plan": ["..."],
    "what_was_given_up": ["..."],
    "what_could_prove_it_wrong": ["..."]
  },
  "comparison": {
    "most_followed_baseline": {
      "allocated_inr": 960000,
      "predicted_outcome": null,
      "fee_status": "simulated"
    }
  },
  "data_notice": [
    "Historical dataset outcomes are crawl-time snapshots, not verified 30-day views.",
    "Creator fees are simulated."
  ]
}
```

The example numbers above are schema examples only. They must never be copied as live demo predictions.

## `POST /api/v1/campaigns/{campaign_id}/revise`

Request:
```json
{
  "instruction": "Cut the budget to ₹6,00,000 and explain what changed."
}
```

Response: same plan schema plus:
```json
{
  "revision": {
    "previous_budget_inr": 1000000,
    "new_budget_inr": 600000,
    "changes": ["..."]
  }
}
```

## Other endpoints

- `GET /health`
- `GET /api/v1/model/info`
- `POST /api/v1/agents/influencer-intel/predict`
- `POST /api/v1/agents/trend-scout/analyze`
- `POST /api/v1/agents/campaign-auditor/audit`
- `GET /api/v1/campaigns/{campaign_id}`

## API rules

- Validate INR budget as positive finite integer.
- Reject budget overflows and invalid constraints.
- Return `confidence` plus interval; never a naked score.
- Distinguish `unknown`, `not_available`, `simulated`, and `measured`.
- The backend owns all calculations and allocation.
- Frontend must not recompute or fabricate predictions.
