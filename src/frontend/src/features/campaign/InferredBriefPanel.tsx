import { Info } from 'lucide-react';
import type { BriefSummary } from '../../types/api';

interface InferredBriefPanelProps {
  summary: BriefSummary;
}

export function InferredBriefPanel({ summary }: InferredBriefPanelProps) {
  return (
    <section className="card card-compact" aria-label="Inferred campaign summary">
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '12px',
          flexWrap: 'wrap',
          marginBottom: summary.assumptions.length > 0 ? '12px' : 0,
        }}
      >
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
          <span className="badge badge-cyan">Product: {summary.product}</span>
          <span className="badge badge-indigo">Audience: {summary.audience}</span>
          {summary.objectives.map((objective) => (
            <span key={objective} className="badge">
              Goal: {objective}
            </span>
          ))}
        </div>
      </div>

      {summary.assumptions.length > 0 && (
        <div
          style={{
            display: 'flex',
            gap: '8px',
            alignItems: 'flex-start',
            padding: '10px 12px',
            borderRadius: 'var(--radius-md)',
            background: 'var(--bg-elevated)',
            border: '1px solid var(--border-subtle)',
            fontSize: '13px',
            color: 'var(--text-secondary)',
          }}
        >
          <Info size={16} color="var(--accent-cyan)" style={{ flexShrink: 0, marginTop: '2px' }} />
          <div>
            <strong style={{ color: 'var(--text-primary)' }}>Assumptions applied: </strong>
            {summary.assumptions.join(' · ')}
          </div>
        </div>
      )}
    </section>
  );
}
