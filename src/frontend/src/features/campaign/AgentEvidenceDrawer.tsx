import { useEffect } from 'react';
import { X } from 'lucide-react';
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
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  return (
    <div
      className="drawer-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="evidence-drawer-title"
      onClick={onClose}
    >
      <div className="drawer-panel" onClick={(e) => e.stopPropagation()}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            gap: '12px',
          }}
        >
          <div>
            <h3 id="evidence-drawer-title" className="section-title">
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
            <X size={14} strokeWidth={1.5} aria-hidden="true" />
            Close
          </button>
        </div>

        {/* Trend Scout */}
        <section className="surface-recessed">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '8px',
            }}
          >
            <span className="status-inline" style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
              <span className="status-dot status-dot-accent" aria-hidden="true" />
              Trend Scout
            </span>
            <span className="meta-tag">{agentSummary.trend_scout.status}</span>
          </div>
          <p style={{ margin: 0, fontSize: '13px', color: 'var(--text-secondary)' }}>
            {agentSummary.trend_scout.summary}
          </p>
        </section>

        {/* Influencer Intel */}
        <section className="surface-recessed">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '8px',
            }}
          >
            <span className="status-inline" style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
              <span className="status-dot status-dot-success" aria-hidden="true" />
              Influencer Intel
            </span>
            <span className="meta-tag">{agentSummary.influencer_intel.status}</span>
          </div>
          <p style={{ margin: '0 0 8px 0', fontSize: '13px', color: 'var(--text-secondary)' }}>
            {agentSummary.influencer_intel.summary}
          </p>
          <p style={{ margin: 0, fontSize: '12px', color: 'var(--text-muted)' }}>
            Target: historical crawl-snapshot view proxy (not post-age-standardized 30-day views).
          </p>
        </section>

        {/* Campaign Auditor */}
        <section className="surface-recessed">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '8px',
            }}
          >
            <span className="status-inline" style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
              <span className="status-dot status-dot-warning" aria-hidden="true" />
              Campaign Auditor
            </span>
            <span className="meta-tag">{agentSummary.campaign_auditor.status}</span>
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
                  border: '1px solid var(--border-hairline)',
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
                  <span className="status-inline">
                    <span
                      className={`status-dot ${
                        rec.audit.risk_level === 'low'
                          ? 'status-dot-success'
                          : rec.audit.risk_level === 'high-review'
                            ? 'status-dot-danger'
                            : 'status-dot-warning'
                      }`}
                    />
                    {rec.audit.risk_level}
                  </span>
                </div>
                <div style={{ color: 'var(--text-muted)' }}>{rec.audit.reasons.join(' · ')}</div>
              </div>
            ))}
          </div>

          <p style={{ margin: '10px 0 0 0', fontSize: '11px', color: 'var(--text-muted)' }}>
            Note: Audit flags indicate sparse history or signal variance for human review — never
            allegations of creator manipulation.
          </p>
        </section>
      </div>
    </div>
  );
}
