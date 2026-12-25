import { useEffect, useState, type FormEvent } from 'react';
import { ArrowRight, GitCompare, Send } from 'lucide-react';
import type { PlanResponse } from '../../types/api';
import { formatInr } from '../../lib/formatters';

interface RevisionPanelProps {
  plan: PlanResponse;
  previousPlan: PlanResponse | null;
  draftInstruction: string;
  isRevising: boolean;
  onRevise: (instruction: string) => void;
}

const QUICK_REVISIONS = [
  'Cut the budget to ₹6,00,000 and explain what changed.',
  'Why not Creator-004?',
];

export function RevisionPanel({
  plan,
  previousPlan,
  draftInstruction,
  isRevising,
  onRevise,
}: RevisionPanelProps) {
  const [instruction, setInstruction] = useState(draftInstruction);

  useEffect(() => {
    if (draftInstruction) {
      setInstruction(draftInstruction);
    }
  }, [draftInstruction]);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = instruction.trim();
    if (!trimmed) return;
    onRevise(trimmed);
  };

  const revision = plan.revision;

  return (
    <section className="section-rule" aria-labelledby="revision-panel-heading">
      <div className="section-header">
        <div>
          <h3 id="revision-panel-heading" className="section-title">
            Challenge or revise this plan
          </h3>
          <p className="section-subtitle">
            Ask why a creator was excluded, swap constraints, or adjust budget in plain language.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {QUICK_REVISIONS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              className="btn btn-sm"
              onClick={() => {
                setInstruction(prompt);
                onRevise(prompt);
              }}
              disabled={isRevising}
            >
              {prompt}
            </button>
          ))}
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}
      >
        <label htmlFor="plan-revision-input" className="sr-only">
          Revision instruction
        </label>
        <input
          id="plan-revision-input"
          type="text"
          className="input"
          style={{ flex: '1 1 280px' }}
          value={instruction}
          onChange={(e) => setInstruction(e.target.value)}
          placeholder='e.g., "Cut the budget to ₹6,00,000" or "Why not Creator-004?"'
          disabled={isRevising}
        />
        <button
          type="submit"
          className="btn btn-primary"
          disabled={isRevising || instruction.trim().length === 0}
        >
          <Send size={14} strokeWidth={1.5} aria-hidden="true" />
          {isRevising ? 'Revising…' : 'Revise Plan'}
        </button>
      </form>

      {revision && (
        <div
          aria-label="Before and after plan comparison"
          style={{
            marginTop: '20px',
            paddingLeft: '16px',
            borderLeft: '2px solid var(--accent)',
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '12px',
              flexWrap: 'wrap',
              marginBottom: '8px',
            }}
          >
            <span className="status-inline" style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
              <GitCompare size={15} strokeWidth={1.5} color="var(--accent-text)" aria-hidden="true" />
              Before / After Comparison
            </span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <span className="meta-tag mono">
                Before: {formatInr(revision.previous_budget_inr)}
                {previousPlan ? ` (${previousPlan.recommendations.length} creators)` : ''}
              </span>
              <ArrowRight size={14} strokeWidth={1.5} color="var(--text-muted)" aria-hidden="true" />
              <span className="meta-tag meta-tag-accent mono">
                After: {formatInr(revision.new_budget_inr)} ({plan.recommendations.length} creators)
              </span>
            </div>
          </div>

          <ul className="editorial-list">
            {revision.changes.map((change, index) => (
              <li key={index}>{change}</li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
