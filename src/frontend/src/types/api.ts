export interface CampaignConstraints {
  max_creator_share?: number;
  min_creators?: number;
  max_creators?: number;
  excluded_categories?: string[];
  preferred_categories?: string[];
}

export interface PlanRequest {
  brief: string;
  budget_inr: number;
  constraints?: CampaignConstraints;
  revision_instruction?: string | null;
}

export interface ReviseRequest {
  instruction: string;
}

export interface BriefSummary {
  product: string;
  audience: string;
  objectives: string[];
  assumptions: string[];
}

export interface BudgetSummary {
  requested_inr: number;
  allocated_inr: number;
  remaining_inr: number;
  currency: string;
  fee_status: 'simulated' | 'measured' | 'unknown' | 'not_available' | string;
}

export interface PredictedViewsRange {
  low: number;
  point: number;
  high: number;
  target_label: string;
}

export interface CreatorAudit {
  risk_level: 'low' | 'review' | 'high-review' | string;
  reasons: string[];
}

export interface CreatorRecommendation {
  creator_ref: string;
  masked_creator_id: string;
  category: string;
  allocation_inr: number;
  assumed_fee_per_post_inr: number;
  deliverables: number;
  predicted_views: PredictedViewsRange;
  confidence: 'low' | 'medium' | 'high' | string;
  suitability_score: number;
  trend_signal: string;
  audit: CreatorAudit;
  why_selected: string[];
  tradeoffs: string[];
}

export interface AgentSummaryItem {
  status: string;
  summary: string;
}

export interface AgentSummary {
  trend_scout: AgentSummaryItem;
  influencer_intel: AgentSummaryItem;
  campaign_auditor: AgentSummaryItem;
}

export interface DecisionExplanation {
  why_this_plan: string[];
  what_was_given_up: string[];
  what_could_prove_it_wrong: string[];
}

export interface MostFollowedBaseline {
  allocated_inr: number;
  predicted_outcome: number | null;
  fee_status: string;
}

export interface PlanComparison {
  most_followed_baseline: MostFollowedBaseline;
}

export interface RevisionDetails {
  previous_budget_inr: number;
  new_budget_inr: number;
  changes: string[];
}

export interface PlanResponse {
  campaign_id: string;
  brief_summary: BriefSummary;
  budget: BudgetSummary;
  recommendations: CreatorRecommendation[];
  agent_summary: AgentSummary;
  decision_explanation: DecisionExplanation;
  comparison: PlanComparison;
  data_notice: string[];
  revision?: RevisionDetails;
}

export interface HealthResponse {
  status: string;
  service?: string;
  version?: string;
}

export interface ModelInfoResponse {
  model_name?: string;
  target?: string;
  metrics?: Record<string, number | string>;
  provenance?: string;
  [key: string]: unknown;
}

export type ApprovalStatus = 'draft' | 'approved' | 'saved';

export interface SavedCampaignSession {
  plan: PlanResponse;
  previousPlan: PlanResponse | null;
  approvalStatus: ApprovalStatus;
  savedAt: string;
  isMock: boolean;
}
