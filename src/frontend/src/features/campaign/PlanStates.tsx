import { AlertTriangle, Compass, LineChart, RefreshCw, ShieldAlert } from 'lucide-react';

export function EmptyPlanState() {
  return (
    <section className="card" aria-label="Empty campaign state">
      <h3 className="section-title">How SpendWise AI Plans Your Campaign</h3>
      <p className="section-subtitle" style={{ marginBottom: '18px' }}>
        Enter a campaign brief and budget above. Three specialist agents evaluate creator
        candidates and pass their evidence to a deterministic budget optimizer.
      </p>
      <div className="grid-3">
        <div className="card card-compact" style={{ background: 'var(--bg-elevated)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
            <Compass size={16} color="var(--accent-cyan)" aria-hidden="true" />
            <strong style={{ fontSize: '14px' }}>1. Trend Scout</strong>
          </div>
          <p className="section-subtitle">
            Measures category &amp; topic momentum across historical upload windows without
            overclaiming niche demand.
          </p>
        </div>

        <div className="card card-compact" style={{ background: 'var(--bg-elevated)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
            <LineChart size={16} color="var(--accent-indigo)" aria-hidden="true" />
            <strong style={{ fontSize: '14px' }}>2. Influencer Intel</strong>
          </div>
          <p className="section-subtitle">
            Predicts historical crawl-snapshot view ranges (low–point–high) from point-in-time
            creator history.
          </p>
        </div>

        <div className="card card-compact" style={{ background: 'var(--bg-elevated)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
            <ShieldAlert size={16} color="var(--status-warning)" aria-hidden="true" />
            <strong style={{ fontSize: '14px' }}>3. Campaign Auditor</strong>
          </div>
          <p className="section-subtitle">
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
    <section className="card" aria-live="polite" aria-busy="true">
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
        <RefreshCw
          size={18}
          color="var(--accent-cyan)"
          style={{ animation: 'spin 1.1s linear infinite' }}
          aria-hidden="true"
        />
        <h3 className="section-title" style={{ margin: 0 }}>
          Evaluating creator candidates &amp; optimizing budget…
        </h3>
      </div>
      <p className="section-subtitle">
        Running Trend Scout, Influencer Intel, Campaign Auditor, and constrained budget allocation.
      </p>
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
    <section
      className="card"
      role="alert"
      style={{
        borderColor: 'rgba(248, 113, 113, 0.45)',
        background: 'rgba(127, 29, 29, 0.16)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', flexWrap: 'wrap' }}>
        <AlertTriangle size={20} color="var(--status-danger)" aria-hidden="true" />
        <div style={{ flex: '1 1 300px' }}>
          <h3 className="section-title" style={{ color: 'var(--status-danger)' }}>
            Unable to generate live campaign plan
          </h3>
          <p style={{ margin: '0 0 12px 0', color: 'var(--text-secondary)', fontSize: '14px' }}>
            {message}
          </p>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-sm btn-primary" onClick={onRetry}>
              <RefreshCw size={14} aria-hidden="true" />
              Retry Live API
            </button>
            <button type="button" className="btn btn-sm" onClick={onUseMockPreview}>
              Preview with Mock Fixture
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
