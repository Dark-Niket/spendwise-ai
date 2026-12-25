import { Info } from 'lucide-react';
import type { BriefSummary } from '../../types/api';

interface InferredBriefPanelProps {
  summary: BriefSummary;
}

export function InferredBriefPanel({ summary }: InferredBriefPanelProps) {
  return (
    <section className="surface surface-compact" aria-label="Inferred campaign summary">
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '16px',
          flexWrap: 'wrap',
          fontSize: '13px',
          marginBottom: summary.assumptions.length > 0 ? '12px' : 0,
        }}
      >
        <span>
          <span style={{ color: 'var(--text-muted)' }}>Product </span>
          <strong style={{ fontWeight: 600 }}>{summary.product}</strong>
        </span>
        <span style={{ color: 'var(--border-strong)' }} aria-hidden="true">
          ·
        </span>
        <span>
          <span style={{ color: 'var(--text-muted)' }}>Audience </span>
          <strong style={{ fontWeight: 600 }}>{summary.audience}</strong>
        </span>
        <span style={{ color: 'var(--border-strong)' }} aria-hidden="true">
          ·
        </span>
        <span>
          <span style={{ color: 'var(--text-muted)' }}>Objectives </span>
          <strong style={{ fontWeight: 600 }}>{summary.objectives.join(', ')}</strong>
        </span>
      </div>

      {summary.assumptions.length > 0 && (
        <div className="notice-bar">
          <Info
            size={15}
            strokeWidth={1.5}
            color="var(--accent-text)"
            style={{ flexShrink: 0, marginTop: '2px' }}
            aria-hidden="true"
          />
          <div>
            <strong style={{ color: 'var(--text-primary)', fontWeight: 500 }}>
              Assumptions applied:{' '}
            </strong>
            {summary.assumptions.join(' · ')}
          </div>
        </div>
      )}
    </section>
  );
}
