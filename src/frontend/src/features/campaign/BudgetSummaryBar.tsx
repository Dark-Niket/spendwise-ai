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
    <section className="metric-strip" aria-label="Budget and plan summary">
      <div className="metric-cell">
        <div className="metric-label">
          <span>Allocated Budget</span>
          <span className="meta-tag meta-tag-warning">
            {budget.fee_status === 'simulated' ? 'Simulated Fees' : budget.fee_status}
          </span>
        </div>
        <div className="metric-value mono">{formatInr(budget.allocated_inr)}</div>
        <div className="metric-meta">
          of {formatInr(budget.requested_inr)} requested · {formatInr(budget.remaining_inr)} buffer
        </div>
      </div>

      <div className="metric-cell">
        <div className="metric-label">Portfolio Mix</div>
        <div className="metric-value mono">{recommendations.length} Creators</div>
        <div className="metric-meta">
          {totalDeliverables} planned deliverables ·{' '}
          {new Set(recommendations.map((r) => r.category)).size} categories
        </div>
      </div>

      <div className="metric-cell">
        <div className="metric-label">Crawl-Snapshot View Proxy</div>
        <div className="metric-value mono">{formatCompactNumber(totalPointViews)}</div>
        <div className="metric-meta">
          {baselineOutcome !== null
            ? `Most-followed baseline: ${formatCompactNumber(baselineOutcome)} (${comparison.most_followed_baseline.fee_status} fees)`
            : `Baseline comparison: not available (${comparison.most_followed_baseline.fee_status} fees)`}
        </div>
      </div>

      <div className="metric-cell">
        <div className="metric-label">Provenance Status</div>
        <div className="metric-value" style={{ fontSize: '16px', marginTop: '4px' }}>
          <span className="status-inline" style={{ fontSize: '15px', fontWeight: 600 }}>
            <span
              className={`status-dot ${isMock ? 'status-dot-warning' : 'status-dot-success'}`}
              aria-hidden="true"
            />
            {isMock ? 'Mock Fixture Preview' : 'Backend Computed'}
          </span>
        </div>
        <div className="metric-meta">Not a 30-day view guarantee</div>
      </div>
    </section>
  );
}
