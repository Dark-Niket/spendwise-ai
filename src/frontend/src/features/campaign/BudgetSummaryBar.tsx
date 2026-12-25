import { Banknote, Layers, ShieldAlert, TrendingUp } from 'lucide-react';
import type { BudgetSummary, CreatorRecommendation, PlanComparison } from '../../types/api';
import { formatCompactNumber, formatInr } from '../../lib/formatters';

interface BudgetSummaryBarProps {
  budget: BudgetSummary;
  recommendations: CreatorRecommendation[];
  comparison: PlanComparison;
  isMock: boolean;
}

export function BudgetSummaryBar({
  budget,
  recommendations,
  comparison,
  isMock,
}: BudgetSummaryBarProps) {
  const totalDeliverables = recommendations.reduce((sum, item) => sum + item.deliverables, 0);
  const totalPointViews = recommendations.reduce(
    (sum, item) => sum + item.predicted_views.point * item.deliverables,
    0
  );
  const baselineOutcome = comparison.most_followed_baseline.predicted_outcome;

  return (
    <section aria-label="Budget and plan summary">
      <div className="grid-3" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))' }}>
        <div className="card card-compact">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Allocated Budget</span>
            <span className="badge badge-warning">
              {budget.fee_status === 'simulated' ? 'Simulated Fees' : budget.fee_status}
            </span>
          </div>
          <div
            className="mono"
            style={{ fontSize: '22px', fontWeight: 700, marginTop: '6px', color: 'var(--text-primary)' }}
          >
            {formatInr(budget.allocated_inr)}
          </div>
          <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px' }}>
            of {formatInr(budget.requested_inr)} requested · {formatInr(budget.remaining_inr)} buffer
          </div>
        </div>

        <div className="card card-compact">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Portfolio Mix</span>
            <Layers size={15} color="var(--accent-cyan)" aria-hidden="true" />
          </div>
          <div
            className="mono"
            style={{ fontSize: '22px', fontWeight: 700, marginTop: '6px', color: 'var(--text-primary)' }}
          >
            {recommendations.length} Creators
          </div>
          <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px' }}>
            {totalDeliverables} planned deliverables across{' '}
            {new Set(recommendations.map((r) => r.category)).size} categories
          </div>
        </div>

        <div className="card card-compact">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
              Crawl-Snapshot View Proxy
            </span>
            <TrendingUp size={15} color="var(--accent-indigo)" aria-hidden="true" />
          </div>
          <div
            className="mono"
            style={{ fontSize: '22px', fontWeight: 700, marginTop: '6px', color: 'var(--text-primary)' }}
          >
            {formatCompactNumber(totalPointViews)}
          </div>
          <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px' }}>
            {baselineOutcome !== null
              ? `Most-followed baseline: ${formatCompactNumber(baselineOutcome)} (${comparison.most_followed_baseline.fee_status} fees)`
              : `Baseline comparison: not available (${comparison.most_followed_baseline.fee_status} fees)`}
          </div>
        </div>

        <div className="card card-compact">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Provenance Status</span>
            {isMock ? (
              <ShieldAlert size={15} color="var(--status-warning)" aria-hidden="true" />
            ) : (
              <Banknote size={15} color="var(--status-success)" aria-hidden="true" />
            )}
          </div>
          <div style={{ fontSize: '16px', fontWeight: 600, marginTop: '8px' }}>
            {isMock ? (
              <span style={{ color: 'var(--status-warning)' }}>Mock Fixture Preview</span>
            ) : (
              <span style={{ color: 'var(--status-success)' }}>Backend Computed</span>
            )}
          </div>
          <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px' }}>
            Not a 30-day view guarantee
          </div>
        </div>
      </div>
    </section>
  );
}
