import { MessageSquare } from 'lucide-react';
import type { CreatorRecommendation } from '../../types/api';
import { formatCompactNumber, formatInr, formatPercent } from '../../lib/formatters';

interface CreatorCardProps {
  creator: CreatorRecommendation;
  totalBudgetInr: number;
  onChallengeCreator: (creatorId: string) => void;
}

function getRiskDotClass(riskLevel: string): string {
  if (riskLevel === 'low') return 'status-dot-success';
  if (riskLevel === 'high-review') return 'status-dot-danger';
  return 'status-dot-warning';
}

export function CreatorCard({
  creator,
  totalBudgetInr,
  onChallengeCreator,
}: CreatorCardProps) {
  const budgetShare =
    totalBudgetInr > 0 ? Math.round((creator.allocation_inr / totalBudgetInr) * 100) : 0;

  const { low, point, high, target_label } = creator.predicted_views;
  const span = Math.max(1, high - low);
  const pointPercent = Math.min(92, Math.max(8, ((point - low) / span) * 100));

  return (
    <article className="creator-row" aria-label={`Creator recommendation ${creator.masked_creator_id}`}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          gap: '12px',
          flexWrap: 'wrap',
          marginBottom: '12px',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <h4 className="mono" style={{ margin: 0, fontSize: '15px', fontWeight: 600 }}>
              {creator.masked_creator_id}
            </h4>
            <span className="meta-tag">{creator.category}</span>
            <span className="status-inline">
              <span className={`status-dot ${getRiskDotClass(creator.audit.risk_level)}`} />
              Audit: {creator.audit.risk_level}
            </span>
          </div>
          <p style={{ margin: '4px 0 0 0', fontSize: '12px', color: 'var(--text-muted)' }}>
            Suitability {formatPercent(creator.suitability_score)} · Trend: {creator.trend_signal} ·{' '}
            {creator.confidence} confidence
          </p>
        </div>

        <div style={{ textAlign: 'right' }}>
          <div className="mono" style={{ fontSize: '17px', fontWeight: 600, color: 'var(--text-primary)' }}>
            {formatInr(creator.allocation_inr)}
          </div>
          <div className="mono" style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
            {creator.deliverables} posts · {formatInr(creator.assumed_fee_per_post_inr)}/post (Simulated) ·{' '}
            {budgetShare}%
          </div>
        </div>
      </div>

      {/* Predicted views interval with visual range bar */}
      <div
        className="surface-recessed"
        style={{ padding: '10px 12px', marginBottom: '12px' }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '8px',
            flexWrap: 'wrap',
            fontSize: '12px',
          }}
        >
          <span style={{ color: 'var(--text-muted)' }}>
            Predicted Views / Post ({target_label})
          </span>
          <span className="mono" style={{ fontWeight: 500, color: 'var(--text-primary)' }}>
            {formatCompactNumber(low)} –{' '}
            <span style={{ color: 'var(--accent-text)', fontWeight: 600 }}>
              {formatCompactNumber(point)}
            </span>{' '}
            – {formatCompactNumber(high)}
          </span>
        </div>
        <div className="range-track" aria-hidden="true">
          <div className="range-fill" style={{ left: '0%', right: '0%' }} />
          <div className="range-point" style={{ left: `${pointPercent}%` }} />
        </div>
      </div>

      {/* Selection rationale & audit reason */}
      <div style={{ display: 'grid', gap: '6px', fontSize: '13px', marginBottom: '10px' }}>
        {creator.why_selected.length > 0 && (
          <div style={{ color: 'var(--text-secondary)' }}>
            <strong style={{ color: 'var(--text-primary)', fontWeight: 500 }}>Why selected: </strong>
            {creator.why_selected.join('; ')}
          </div>
        )}
        {creator.audit.reasons.length > 0 && (
          <div style={{ color: 'var(--text-muted)', fontSize: '12px' }}>
            <strong style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>Audit signal: </strong>
            {creator.audit.reasons.join(' · ')}
          </div>
        )}
        {creator.tradeoffs.length > 0 && (
          <div style={{ color: 'var(--text-muted)', fontSize: '12px' }}>
            <strong style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>Trade-off: </strong>
            {creator.tradeoffs.join('; ')}
          </div>
        )}
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <button
          type="button"
          className="btn btn-sm btn-ghost"
          onClick={() => onChallengeCreator(creator.masked_creator_id)}
        >
          <MessageSquare size={14} strokeWidth={1.5} aria-hidden="true" />
          Ask about {creator.masked_creator_id}
        </button>
      </div>
    </article>
  );
}
