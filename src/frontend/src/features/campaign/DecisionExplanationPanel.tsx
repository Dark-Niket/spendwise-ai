import { AlertCircle, CheckCircle2, GitCompareArrows, HelpCircle } from 'lucide-react';
import type { DecisionExplanation } from '../../types/api';

interface DecisionExplanationPanelProps {
  explanation: DecisionExplanation;
  dataNotice: string[];
}

export function DecisionExplanationPanel({
  explanation,
  dataNotice,
}: DecisionExplanationPanelProps) {
  return (
    <section className="card" aria-labelledby="decision-explanation-heading">
      <h3 id="decision-explanation-heading" className="section-title">
        Decision Rationale &amp; Uncertainty
      </h3>
      <p className="section-subtitle" style={{ marginBottom: '16px' }}>
        Why the optimizer chose this allocation, what alternatives were traded off, and what could
        invalidate these assumptions.
      </p>

      <div className="grid-3">
        <div className="card card-compact" style={{ background: 'var(--bg-elevated)' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              marginBottom: '8px',
              fontWeight: 600,
              fontSize: '14px',
            }}
          >
            <CheckCircle2 size={16} color="var(--status-success)" aria-hidden="true" />
            Why This Plan
          </div>
          <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '13px', color: 'var(--text-secondary)' }}>
            {explanation.why_this_plan.map((item, idx) => (
              <li key={idx} style={{ marginBottom: '6px' }}>
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="card card-compact" style={{ background: 'var(--bg-elevated)' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              marginBottom: '8px',
              fontWeight: 600,
              fontSize: '14px',
            }}
          >
            <GitCompareArrows size={16} color="var(--accent-cyan)" aria-hidden="true" />
            What Was Given Up
          </div>
          <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '13px', color: 'var(--text-secondary)' }}>
            {explanation.what_was_given_up.map((item, idx) => (
              <li key={idx} style={{ marginBottom: '6px' }}>
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="card card-compact" style={{ background: 'var(--bg-elevated)' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              marginBottom: '8px',
              fontWeight: 600,
              fontSize: '14px',
            }}
          >
            <HelpCircle size={16} color="var(--status-warning)" aria-hidden="true" />
            What Could Prove It Wrong
          </div>
          <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '13px', color: 'var(--text-secondary)' }}>
            {explanation.what_could_prove_it_wrong.map((item, idx) => (
              <li key={idx} style={{ marginBottom: '6px' }}>
                {item}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {dataNotice.length > 0 && (
        <div
          style={{
            marginTop: '16px',
            padding: '10px 12px',
            borderRadius: 'var(--radius-md)',
            background: 'var(--status-warning-soft)',
            border: '1px solid rgba(251, 191, 36, 0.3)',
            display: 'flex',
            gap: '8px',
            alignItems: 'flex-start',
            fontSize: '12px',
            color: 'var(--text-secondary)',
          }}
        >
          <AlertCircle size={16} color="var(--status-warning)" style={{ flexShrink: 0, marginTop: '1px' }} />
          <div>
            <strong style={{ color: 'var(--text-primary)' }}>Data &amp; Simulation Notice: </strong>
            {dataNotice.join(' · ')}
          </div>
        </div>
      )}
    </section>
  );
}
