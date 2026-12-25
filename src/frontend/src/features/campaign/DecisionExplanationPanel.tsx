import { AlertCircle } from 'lucide-react';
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
    <section className="section-rule" aria-labelledby="decision-explanation-heading">
      <div className="section-header" style={{ marginBottom: '12px' }}>
        <div>
          <h3 id="decision-explanation-heading" className="section-title">
            Decision rationale &amp; uncertainty
          </h3>
          <p className="section-subtitle">
            Why the optimizer chose this allocation, what alternatives were traded off, and what
            could invalidate these assumptions.
          </p>
        </div>
      </div>

      <div className="editorial-grid">
        <div className="editorial-col">
          <div className="status-inline" style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
            <span className="status-dot status-dot-success" aria-hidden="true" />
            Why This Plan
          </div>
          <ul className="editorial-list">
            {explanation.why_this_plan.map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ul>
        </div>

        <div className="editorial-col">
          <div className="status-inline" style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
            <span className="status-dot status-dot-accent" aria-hidden="true" />
            What Was Given Up
          </div>
          <ul className="editorial-list">
            {explanation.what_was_given_up.map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ul>
        </div>

        <div className="editorial-col">
          <div className="status-inline" style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
            <span className="status-dot status-dot-warning" aria-hidden="true" />
            What Could Prove It Wrong
          </div>
          <ul className="editorial-list">
            {explanation.what_could_prove_it_wrong.map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ul>
        </div>
      </div>

      {dataNotice.length > 0 && (
        <div className="notice-line" style={{ marginTop: '20px' }}>
          <AlertCircle
            size={15}
            strokeWidth={1.5}
            color="var(--status-warning)"
            style={{ flexShrink: 0, marginTop: '2px' }}
            aria-hidden="true"
          />
          <div>
            <strong style={{ color: 'var(--text-primary)', fontWeight: 500 }}>
              Data &amp; simulation notice:{' '}
            </strong>
            {dataNotice.join(' · ')}
          </div>
        </div>
      )}
    </section>
  );
}
