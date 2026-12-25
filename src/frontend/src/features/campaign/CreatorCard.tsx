import { CheckCircle2, MessageSquare, ShieldAlert, TrendingUp } from 'lucide-react';
import type { CreatorRecommendation } from '../../types/api';
import { formatCompactNumber, formatInr, formatPercent } from '../../lib/formatters';

interface CreatorCardProps {
  creator: CreatorRecommendation;
  totalBudgetInr: number;
  onChallengeCreator: (creatorId: string) => void;
}

function getRiskBadgeClass(riskLevel: string): string {
  if (riskLevel === 'low') return 'badge-success';
  if (riskLevel === 'high-review') return 'badge-danger';
  return 'badge-warning';
}

function getConfidenceBadgeClass(confidence: string): string {
  if (confidence === 'high') return 'badge-cyan';
  if (confidence === 'medium') return 'badge-indigo';
  return 'badge-warning';
}

export function CreatorCard({
  creator,
  totalBudgetInr,
  onChallengeCreator,
}: CreatorCardProps) {
  const budgetShare =
    totalBudgetInr > 0 ? Math.round((creator.allocation_inr / totalBudgetInr) * 100) : 0;

  return (
    <article className="card" aria-label={`Creator recommendation ${creator.masked_creator_id}`}>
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
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <h4 className="mono" style={{ margin: 0, fontSize: '16px', fontWeight: 700 }}>
              {creator.masked_creator_id}
            </h4>
            <span className="badge">{creator.category}</span>
            <span className={`badge ${getConfidenceBadgeClass(creator.confidence)}`}>
              {creator.confidence} confidence
            </span>
          </div>
          <p style={{ margin: '4px 0 0 0', fontSize: '12px', color: 'var(--text-muted)' }}>
            Suitability {formatPercent(creator.suitability_score)} · Trend: {creator.trend_signal}
          </p>
        </div>

        <div style={{ textAlign: 'right' }}>
          <div className="mono" style={{ fontSize: '18px', fontWeight: 700, color: 'var(--accent-cyan)' }}>
            {formatInr(creator.allocation_inr)}
          </div>
          <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
            {creator.deliverables} posts · {formatInr(creator.assumed_fee_per_post_inr)}/post (Simulated) ·{' '}
            {budgetShare}% share
          </div>
        </div>
      </div>

      {/* Predicted views interval */}
      <div
        style={{
          padding: '10px 12px',
          borderRadius: 'var(--radius-md)',
          background: 'var(--bg-elevated)',
          border: '1px solid var(--border-subtle)',
          marginBottom: '12px',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '8px',
            flexWrap: 'wrap',
            marginBottom: '4px',
          }}
        >
          <span
            style={{
              fontSize: '12px',
              color: 'var(--text-muted)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            <TrendingUp size={14} color="var(--accent-cyan)" aria-hidden="true" />
            Predicted Views / Post ({creator.predicted_views.target_label})
          </span>
          <span className="mono" style={{ fontSize: '13px', fontWeight: 600 }}>
            {formatCompactNumber(creator.predicted_views.low)} –{' '}
            <span style={{ color: 'var(--accent-cyan)' }}>
              {formatCompactNumber(creator.predicted_views.point)}
            </span>{' '}
            – {formatCompactNumber(creator.predicted_views.high)}
          </span>
        </div>
      </div>

      {/* Audit + Selection + Tradeoffs */}
      <div style={{ display: 'grid', gap: '8px', fontSize: '13px', marginBottom: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <span className={`badge ${getRiskBadgeClass(creator.audit.risk_level)}`}>
            <ShieldAlert size={12} aria-hidden="true" />
            Audit: {creator.audit.risk_level}
          </span>
          <span style={{ color: 'var(--text-secondary)' }}>
            {creator.audit.reasons.join(' · ')}
          </span>
        </div>

        {creator.why_selected.length > 0 && (
          <div style={{ color: 'var(--text-secondary)', display: 'flex', gap: '6px' }}>
            <CheckCircle2
              size={15}
              color="var(--status-success)"
              style={{ flexShrink: 0, marginTop: '2px' }}
              aria-hidden="true"
            />
            <span>
              <strong style={{ color: 'var(--text-primary)' }}>Why selected: </strong>
              {creator.why_selected.join('; ')}
            </span>
          </div>
        )}

        {creator.tradeoffs.length > 0 && (
          <div style={{ color: 'var(--text-muted)', fontSize: '12px' }}>
            <strong style={{ color: 'var(--text-secondary)' }}>Trade-off: </strong>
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
          <MessageSquare size={14} aria-hidden="true" />
          Ask about {creator.masked_creator_id}
        </button>
      </div>
    </article>
  );
}
