import { AlertTriangle, RefreshCw } from 'lucide-react';

export function EmptyPlanState() {
  return (
    <section className="section-rule" aria-label="Empty campaign state">
      <div className="section-header" style={{ marginBottom: '12px' }}>
        <div>
          <h3 className="section-title">How SpendWise Plans Your Campaign</h3>
          <p className="section-subtitle">
            Enter a campaign brief and budget above. Three specialist agents evaluate creator
            candidates and pass structured evidence to a deterministic budget optimizer.
          </p>
        </div>
      </div>

      <div className="editorial-grid">
        <div className="editorial-col">
          <div className="status-inline" style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
            <span className="status-dot status-dot-accent" aria-hidden="true" />
            1. Trend Scout
          </div>
          <p className="section-subtitle" style={{ marginTop: '6px' }}>
            Measures category and topic momentum across historical upload windows without
            overclaiming niche demand.
          </p>
        </div>

        <div className="editorial-col">
          <div className="status-inline" style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
            <span className="status-dot status-dot-success" aria-hidden="true" />
            2. Influencer Intel
          </div>
          <p className="section-subtitle" style={{ marginTop: '6px' }}>
            Predicts historical crawl-snapshot view ranges (low–point–high) from point-in-time
            creator history.
          </p>
        </div>

        <div className="editorial-col">
          <div className="status-inline" style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
            <span className="status-dot status-dot-warning" aria-hidden="true" />
            3. Campaign Auditor
          </div>
          <p className="section-subtitle" style={{ marginTop: '6px' }}>
            Flags sparse history, category mismatch, or signal anomalies for human review without
            accusing creators.
          </p>
        </div>
      </div>
    </section>
  );
}

export function LoadingPlanState() {
  return (
    <section className="section-rule" aria-live="polite" aria-busy="true">
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <RefreshCw
          size={16}
          strokeWidth={1.5}
          color="var(--accent-text)"
          style={{ animation: 'spin 1s linear infinite' }}
          aria-hidden="true"
        />
        <div>
          <h3 className="section-title">Evaluating creator candidates &amp; optimizing budget…</h3>
          <p className="section-subtitle">
            Running Trend Scout, Influencer Intel, Campaign Auditor, and constrained allocation.
          </p>
        </div>
      </div>
    </section>
  );
}

interface ErrorPlanBannerProps {
  message: string;
  onRetry: () => void;
  onUseMockPreview: () => void;
}

export function ErrorPlanBanner({
  message,
  onRetry,
  onUseMockPreview,
}: ErrorPlanBannerProps) {
  return (
    <section className="error-bar" role="alert">
      <AlertTriangle
        size={18}
        strokeWidth={1.5}
        color="var(--status-danger)"
        style={{ flexShrink: 0, marginTop: '2px' }}
        aria-hidden="true"
      />
      <div style={{ flex: '1 1 300px' }}>
        <h3 className="section-title" style={{ color: 'var(--status-danger)' }}>
          Unable to generate live campaign plan
        </h3>
        <p style={{ margin: '4px 0 12px 0', color: 'var(--text-secondary)', fontSize: '13px' }}>
          {message}
        </p>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-sm btn-primary" onClick={onRetry}>
            <RefreshCw size={14} strokeWidth={1.5} aria-hidden="true" />
            Retry Live API
          </button>
          <button type="button" className="btn btn-sm" onClick={onUseMockPreview}>
            Preview with Mock Fixture
          </button>
        </div>
      </div>
    </section>
  );
}
