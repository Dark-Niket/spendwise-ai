import type { PlanResponse } from '../types/api';

/**
 * Isolated mock fixtures for frontend development & offline preview ONLY.
 * Never present these values as real trained-model predictions or live backend outputs.
 */
export const MOCK_INITIAL_PLAN: PlanResponse = {
  campaign_id: 'mock-campaign-sunscreen-001',
  brief_summary: {
    product: 'sunscreen',
    audience: 'college students',
    objectives: ['reach', 'engagement'],
    assumptions: [
      'Audience geography not specified (defaulted to pan-India urban campuses).',
      'Creator fees are simulated rates for budget allocation modeling.',
      'Mock fixture active: connect FastAPI backend for trained Influencer Intel predictions.',
    ],
  },
  budget: {
    requested_inr: 1000000,
    allocated_inr: 960000,
    remaining_inr: 40000,
    currency: 'INR',
    fee_status: 'simulated',
  },
  recommendations: [
    {
      creator_ref: 'Creator-012',
      masked_creator_id: 'Creator-012',
      category: 'Howto & Style',
      allocation_inr: 320000,
      assumed_fee_per_post_inr: 80000,
      deliverables: 4,
      predicted_views: {
        low: 18500,
        point: 29400,
        high: 46800,
        target_label: 'historical crawl-snapshot view proxy',
      },
      confidence: 'high',
      suitability_score: 0.89,
      trend_signal: 'positive',
      audit: {
        risk_level: 'low',
        reasons: ['Consistent prior upload cadence and stable engagement ratio'],
      },
      why_selected: [
        'Strong recent creator baseline in Howto & Style',
        'Relevant historical skincare and daily-routine topic signal',
      ],
      tradeoffs: ['Higher simulated fee per deliverable than mid-tier education creators'],
    },
    {
      creator_ref: 'Creator-047',
      masked_creator_id: 'Creator-047',
      category: 'Education',
      allocation_inr: 240000,
      assumed_fee_per_post_inr: 60000,
      deliverables: 4,
      predicted_views: {
        low: 14200,
        point: 22100,
        high: 35500,
        target_label: 'historical crawl-snapshot view proxy',
      },
      confidence: 'medium',
      suitability_score: 0.84,
      trend_signal: 'positive',
      audit: {
        risk_level: 'low',
        reasons: ['No abrupt view-spike anomalies in prior window'],
      },
      why_selected: [
        'Strong college-age audience overlap in Education',
        'Balanced cost per simulated deliverable',
      ],
      tradeoffs: ['Slightly lower topical match to cosmetics than Howto & Style'],
    },
    {
      creator_ref: 'Creator-108',
      masked_creator_id: 'Creator-108',
      category: 'Howto & Style',
      allocation_inr: 220000,
      assumed_fee_per_post_inr: 55000,
      deliverables: 4,
      predicted_views: {
        low: 11800,
        point: 19600,
        high: 33900,
        target_label: 'historical crawl-snapshot view proxy',
      },
      confidence: 'medium',
      suitability_score: 0.81,
      trend_signal: 'positive',
      audit: {
        risk_level: 'review',
        reasons: ['Limited recent history in the latest 60-day window'],
      },
      why_selected: [
        'High historical engagement efficiency per rupee',
        'Adds category diversity within max-share cap',
      ],
      tradeoffs: ['Wider uncertainty interval due to sparser recent history'],
    },
    {
      creator_ref: 'Creator-204',
      masked_creator_id: 'Creator-204',
      category: 'People & Blogs',
      allocation_inr: 180000,
      assumed_fee_per_post_inr: 60000,
      deliverables: 3,
      predicted_views: {
        low: 10500,
        point: 17200,
        high: 29800,
        target_label: 'historical crawl-snapshot view proxy',
      },
      confidence: 'medium',
      suitability_score: 0.77,
      trend_signal: 'neutral',
      audit: {
        risk_level: 'low',
        reasons: ['Clean historical signal consistency'],
      },
      why_selected: [
        'Campus vlog format aligns with college-student reach objective',
        'Diversifies portfolio away from single-category concentration',
      ],
      tradeoffs: ['Neutral category momentum compared with Howto & Style'],
    },
  ],
  agent_summary: {
    trend_scout: {
      status: 'complete',
      summary:
        'Howto & Style and Education show positive recent-vs-prior momentum; sunscreen-specific niche demand cannot be verified directly from historical tags.',
    },
    influencer_intel: {
      status: 'complete',
      summary:
        'Estimated crawl-snapshot view intervals for 4 shortlisted creators using point-in-time prior history.',
    },
    campaign_auditor: {
      status: 'complete',
      summary:
        '3 creators passed with low review risk; Creator-108 flagged for review due to sparse recent uploads (not an allegation of manipulation).',
    },
  },
  decision_explanation: {
    why_this_plan: [
      'Capped maximum single-creator share at 35% to reduce concentration risk.',
      'Balanced Howto & Style topical relevance with Education and campus-vlog reach.',
      'Retained ₹40,000 unallocated buffer rather than forcing a low-confidence deliverable.',
    ],
    what_was_given_up: [
      'Excluded Creator-004 whose simulated fee consumed >40% of budget with wider interval variance.',
      'Traded peak single-creator reach for 4-creator diversification.',
    ],
    what_could_prove_it_wrong: [
      'Historical views are crawl-time snapshots and do not control for post age at crawl.',
      'Simulated creator fees may differ from negotiated campus-campaign rates.',
      'Product-specific conversion for sunscreen is not directly observed in historical data.',
    ],
  },
  comparison: {
    most_followed_baseline: {
      allocated_inr: 960000,
      predicted_outcome: 68200,
      fee_status: 'simulated',
    },
  },
  data_notice: [
    'MOCK FIXTURE DATA: Connect the FastAPI backend for live model inference.',
    'Historical dataset outcomes are crawl-time snapshots, not verified 30-day views.',
    'Creator fees are simulated.',
  ],
};

export function buildMockRevision(
  currentPlan: PlanResponse,
  instruction: string
): PlanResponse {
  const lower = instruction.toLowerCase();
  const previousBudget = currentPlan.budget.requested_inr;

  // Handle budget cut example: "Cut the budget to ₹6,00,000" or numbers
  const lakhMatch = lower.match(/(\d+(?:\.\d+)?)\s*lakh/);
  const numericMatch = lower.replace(/,/g, '').match(/(\d{5,8})/);

  let newBudget = previousBudget;
  if (lakhMatch) {
    newBudget = Math.round(parseFloat(lakhMatch[1]) * 100000);
  } else if (numericMatch) {
    newBudget = parseInt(numericMatch[1], 10);
  } else if (lower.includes('cut') || lower.includes('reduce')) {
    newBudget = 600000;
  }

  const isBudgetChange = newBudget !== previousBudget;
  const mentionsCreator4 =
    lower.includes('creator 4') ||
    lower.includes('creator-004') ||
    lower.includes('creator-4');

  if (mentionsCreator4 && !isBudgetChange) {
    return {
      ...currentPlan,
      revision: {
        previous_budget_inr: previousBudget,
        new_budget_inr: previousBudget,
        changes: [
          'Evaluated Creator-004 against current constraints: simulated fee (₹4,20,000 for 3 posts) exceeds the 35% max creator share cap.',
          'Creator-004 also carries a wider prediction interval and a review flag for irregular upload gaps.',
          'Kept current 4-creator diversified allocation unchanged.',
        ],
      },
    };
  }

  // Recompute mock scaled deliverables for reduced budget
  const scale = Math.max(0.25, Math.min(1.5, newBudget / previousBudget));
  const updatedRecs = currentPlan.recommendations
    .slice(0, newBudget <= 650000 ? 3 : currentPlan.recommendations.length)
    .map((rec) => {
      const targetDeliverables = Math.max(1, Math.round(rec.deliverables * scale));
      const newAlloc = targetDeliverables * rec.assumed_fee_per_post_inr;
      return {
        ...rec,
        deliverables: targetDeliverables,
        allocation_inr: newAlloc,
      };
    });

  let allocated = updatedRecs.reduce((sum, r) => sum + r.allocation_inr, 0);
  // Trim if over budget
  if (allocated > newBudget && updatedRecs.length > 0) {
    const last = updatedRecs[updatedRecs.length - 1];
    if (last.deliverables > 1) {
      last.deliverables -= 1;
      last.allocation_inr = last.deliverables * last.assumed_fee_per_post_inr;
    } else {
      updatedRecs.pop();
    }
    allocated = updatedRecs.reduce((sum, r) => sum + r.allocation_inr, 0);
  }

  return {
    ...currentPlan,
    budget: {
      ...currentPlan.budget,
      requested_inr: newBudget,
      allocated_inr: allocated,
      remaining_inr: Math.max(0, newBudget - allocated),
    },
    recommendations: updatedRecs,
    revision: {
      previous_budget_inr: previousBudget,
      new_budget_inr: newBudget,
      changes: [
        `Adjusted budget from ₹${previousBudget.toLocaleString('en-IN')} to ₹${newBudget.toLocaleString('en-IN')}.`,
        `Retained ${updatedRecs.length} creators prioritized by utility-per-rupee and low audit risk.`,
        'Scaled deliverables to respect simulated fee constraints without exceeding the new cap.',
      ],
    },
  };
}
