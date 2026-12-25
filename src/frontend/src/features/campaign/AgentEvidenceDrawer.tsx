import { Compass, LineChart, ShieldAlert, X } from 'lucide-react';
import type { AgentSummary, CreatorRecommendation } from '../../types/api';

interface AgentEvidenceDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  agentSummary: AgentSummary;
  recommendations: CreatorRecommendation[];
}

export function AgentEvidenceDrawer({
  isOpen,
  onClose,
  agentSummary,
  recommendations,
}: AgentEvidenceDrawerProps) {
  if (!isOpen) {
    return null;
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="evidence-drawer-title"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 50,
        background: 'rgba(2, 6, 23, 0.7)',
        display: 'flex',
        justifyContent: 'flex-end',
      }}
      onClick={onClose}
    >
      <div
        style={{
          width: 'min(520px, 100vw)',
          height: '100%',
          overflowY: 'auto',
          background: 'var(--bg-surface)',
          borderLeft: '1px solid var(--border-default)',
          boxShadow: 'var(--shadow-drawer)',
          padding: '24px',
          display: 'flex',
          flexDirection: 'column',
          gap: '16px',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '12px',
          }}
        >
          <div>
            <h3 id="evidence-drawer-title" className="section-title" style={{ margin: 0 }}>
              Three-Agent Evidence &amp; Disagreements
            </h3>
            <p className="section-subtitle">
              Independent specialist signals reconciled by the deterministic optimizer
            </p>
          </div>
          <button
            type="button"
            className="btn btn-sm"
            onClick={onClose}
            aria-label="Close evidence drawer"
          >
            <X size={16} aria-hidden="true" />
            Close
          </button>
        </div>

        {/* Trend Scout */}
        <section className="card card-compact" style={{ background: 'var(--bg-elevated)' }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '8px',
            }}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', fontWeight: 600 }}>
              <Compass size={16} color="var(--accent-cyan)" aria-hidden="true" />
              Trend Scout
            </span>
            <span className="badge badge-cyan">{agentSummary.trend_scout.status}</span>
          </div>
          <p style={{ margin: 0, fontSize: '13px', color: 'var(--text-secondary)' }}>
            {agentSummary.trend_scout.summary}
          </p>
        </section>

        {/* Influencer Intel */}
        <section className="card card-compact" style={{ background: 'var(--bg-elevated)' }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '8px',
            }}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', fontWeight: 600 }}>
              <LineChart size={16} color="var(--accent-indigo)" aria-hidden="true" />
              Influencer Intel
            </span>
            <span className="badge badge-indigo">{agentSummary.influencer_intel.status}</span>
          </div>
          <p style={{ margin: '0 0 8px 0', fontSize: '13px', color: 'var(--text-secondary)' }}>
            {agentSummary.influencer_intel.summary}
          </p>
          <p style={{ margin: 0, fontSize: '12px', color: 'var(--text-muted)' }}>
            Target: historical crawl-snapshot view proxy (not post-age-standardized 30-day views).
          </p>
        </section>

        {/* Campaign Auditor */}
        <section className="card card-compact" style={{ background: 'var(--bg-elevated)' }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '8px',
            }}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', fontWeight: 600 }}>
              <ShieldAlert size={16} color="var(--status-warning)" aria-hidden="true" />
              Campaign Auditor
            </span>
            <span className="badge badge-warning">{agentSummary.campaign_auditor.status}</span>
          </div>
          <p style={{ margin: '0 0 10px 0', fontSize: '13px', color: 'var(--text-secondary)' }}>
            {agentSummary.campaign_auditor.summary}
          </p>

          <div style={{ display: 'grid', gap: '8px' }}>
            {recommendations.map((rec) => (
              <div
                key={rec.masked_creator_id}
                style={{
                  padding: '8px 10px',
                  borderRadius: 'var(--radius-sm)',
                  background: 'var(--bg-surface)',
                  border: '1px solid var(--border-subtle)',
                  fontSize: '12px',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '4px',
                  }}
                >
                  <strong className="mono">{rec.masked_creator_id}</strong>
                  <span
                    className={`badge ${
                      rec.audit.risk_level === 'low'
                        ? 'badge-success'
                        : rec.audit.risk_level === 'high-review'
                          ? 'badge-danger'
                          : 'badge-warning'
                    }`}
                  >
                    {rec.audit.risk_level}
                  </span>
                </div>
                <div style={{ color: 'var(--text-muted)' }}>
                  {rec.audit.reasons.join(' · ')}
                </div>
              </div>
            ))}
          </div>

          <p style={{ margin: '10px 0 0 0', fontSize: '11px', color: 'var(--text-faint)' }}>
            Note: Audit flags indicate sparse history or signal variance for human review — never
            allegations of creator manipulation.
          </p>
        </section>
      </div>
    </div>
  );
}
