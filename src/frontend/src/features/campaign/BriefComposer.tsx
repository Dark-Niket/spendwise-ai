import { useState, type FormEvent } from 'react';
import { SlidersHorizontal, Sparkles, RotateCcw } from 'lucide-react';
import type { CampaignConstraints, PlanRequest } from '../../types/api';
import { formatInr } from '../../lib/formatters';

interface BriefComposerProps {
  initialBrief?: string;
  initialBudgetInr?: number;
  isLoading: boolean;
  hasSavedSession: boolean;
  onSubmit: (request: PlanRequest) => void;
  onLoadSavedSession: () => void;
}

const EXAMPLE_BRIEFS = [
  {
    label: 'Sunscreen · ₹10 Lakh',
    brief:
      'We are launching a sunscreen for college students. We have ₹10 lakh. Prioritize reach and engagement.',
    budgetInr: 1000000,
    preferredCategories: ['Howto & Style', 'Education'],
  },
  {
    label: 'Coding Bootcamp · ₹6 Lakh',
    brief:
      'Launching an affordable weekend coding bootcamp for engineering undergrads with ₹6,00,000. Prioritize credible tech educators.',
    budgetInr: 600000,
    preferredCategories: ['Education', 'Science & Technology'],
  },
];

export function BriefComposer({
  initialBrief = EXAMPLE_BRIEFS[0].brief,
  initialBudgetInr = EXAMPLE_BRIEFS[0].budgetInr,
  isLoading,
  hasSavedSession,
  onSubmit,
  onLoadSavedSession,
}: BriefComposerProps) {
  const [brief, setBrief] = useState(initialBrief);
  const [budgetInput, setBudgetInput] = useState(String(initialBudgetInr));
  const [showConstraints, setShowConstraints] = useState(false);
  const [maxSharePercent, setMaxSharePercent] = useState(35);
  const [minCreators, setMinCreators] = useState(3);
  const [maxCreators, setMaxCreators] = useState(8);
  const [preferredCategoriesText, setPreferredCategoriesText] = useState(
    'Howto & Style, Education'
  );
  const [excludedCategoriesText, setExcludedCategoriesText] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);

  const parsedBudget = Number(budgetInput.replace(/,/g, '').trim());

  const handleApplyExample = (example: (typeof EXAMPLE_BRIEFS)[number]) => {
    setBrief(example.brief);
    setBudgetInput(String(example.budgetInr));
    setPreferredCategoriesText(example.preferredCategories.join(', '));
    setValidationError(null);
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const trimmedBrief = brief.trim();
    if (trimmedBrief.length < 10) {
      setValidationError('Please enter a campaign brief of at least 10 characters.');
      return;
    }
    if (!Number.isFinite(parsedBudget) || !Number.isInteger(parsedBudget) || parsedBudget <= 0) {
      setValidationError('Budget must be a positive whole number in INR.');
      return;
    }
    if (minCreators > maxCreators) {
      setValidationError('Minimum creators cannot exceed maximum creators.');
      return;
    }

    setValidationError(null);

    const parseTags = (raw: string) =>
      raw
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean);

    const constraints: CampaignConstraints = {
      max_creator_share: Math.min(1, Math.max(0.1, maxSharePercent / 100)),
      min_creators: minCreators,
      max_creators: maxCreators,
      preferred_categories: parseTags(preferredCategoriesText),
      excluded_categories: parseTags(excludedCategoriesText),
    };

    onSubmit({
      brief: trimmedBrief,
      budget_inr: parsedBudget,
      constraints,
      revision_instruction: null,
    });
  };

  return (
    <section className="card" aria-labelledby="brief-composer-heading">
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          gap: '12px',
          flexWrap: 'wrap',
          marginBottom: '16px',
        }}
      >
        <div>
          <h2 id="brief-composer-heading" className="section-title">
            Campaign Brief
          </h2>
          <p className="section-subtitle">
            Describe your product, audience, and goal in plain language. Missing details are
            surfaced as explicit assumptions.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {EXAMPLE_BRIEFS.map((example) => (
            <button
              key={example.label}
              type="button"
              className="btn btn-sm"
              onClick={() => handleApplyExample(example)}
              disabled={isLoading}
            >
              {example.label}
            </button>
          ))}
          {hasSavedSession && (
            <button
              type="button"
              className="btn btn-sm"
              onClick={onLoadSavedSession}
              disabled={isLoading}
            >
              <RotateCcw size={14} aria-hidden="true" />
              Restore Saved Plan
            </button>
          )}
        </div>
      </div>

      <form onSubmit={handleSubmit} noValidate>
        <div style={{ display: 'grid', gap: '16px' }}>
          <div>
            <label
              htmlFor="campaign-brief-input"
              style={{ display: 'block', fontSize: '13px', fontWeight: 500, marginBottom: '6px' }}
            >
              Campaign goal &amp; target audience
            </label>
            <textarea
              id="campaign-brief-input"
              className="textarea"
              value={brief}
              onChange={(e) => setBrief(e.target.value)}
              placeholder="e.g., We are launching a sunscreen for college students. We have ₹10 lakh. Prioritize reach and engagement."
              rows={3}
              disabled={isLoading}
            />
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'flex-end',
              justifyContent: 'space-between',
              gap: '16px',
              flexWrap: 'wrap',
            }}
          >
            <div style={{ minWidth: '220px', flex: '1 1 240px', maxWidth: '320px' }}>
              <label
                htmlFor="campaign-budget-input"
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '13px',
                  fontWeight: 500,
                  marginBottom: '6px',
                }}
              >
                <span>Total Budget (INR)</span>
                <span className="mono" style={{ color: 'var(--accent-cyan)' }}>
                  {Number.isFinite(parsedBudget) && parsedBudget > 0
                    ? formatInr(parsedBudget)
                    : '—'}
                </span>
              </label>
              <input
                id="campaign-budget-input"
                type="number"
                min={1000}
                step={1000}
                className="input mono"
                value={budgetInput}
                onChange={(e) => setBudgetInput(e.target.value)}
                disabled={isLoading}
              />
            </div>

            <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn"
                onClick={() => setShowConstraints((prev) => !prev)}
                aria-expanded={showConstraints}
                disabled={isLoading}
              >
                <SlidersHorizontal size={15} aria-hidden="true" />
                {showConstraints ? 'Hide Constraints' : 'Guardrails & Constraints'}
              </button>

              <button type="submit" className="btn btn-primary" disabled={isLoading}>
                <Sparkles size={15} aria-hidden="true" />
                {isLoading ? 'Generating Plan…' : 'Generate Plan'}
              </button>
            </div>
          </div>

          {showConstraints && (
            <div
              className="card card-compact"
              style={{
                background: 'var(--bg-elevated)',
                display: 'grid',
                gap: '12px',
                gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
              }}
            >
              <div>
                <label
                  htmlFor="max-share-input"
                  style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)', marginBottom: '4px' }}
                >
                  Max Share / Creator (%)
                </label>
                <input
                  id="max-share-input"
                  type="number"
                  min={15}
                  max={100}
                  className="input mono"
                  value={maxSharePercent}
                  onChange={(e) => setMaxSharePercent(Number(e.target.value))}
                />
              </div>
              <div>
                <label
                  htmlFor="min-creators-input"
                  style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)', marginBottom: '4px' }}
                >
                  Min Creators
                </label>
                <input
                  id="min-creators-input"
                  type="number"
                  min={1}
                  max={20}
                  className="input mono"
                  value={minCreators}
                  onChange={(e) => setMinCreators(Number(e.target.value))}
                />
              </div>
              <div>
                <label
                  htmlFor="max-creators-input"
                  style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)', marginBottom: '4px' }}
                >
                  Max Creators
                </label>
                <input
                  id="max-creators-input"
                  type="number"
                  min={1}
                  max={20}
                  className="input mono"
                  value={maxCreators}
                  onChange={(e) => setMaxCreators(Number(e.target.value))}
                />
              </div>
              <div>
                <label
                  htmlFor="preferred-categories-input"
                  style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)', marginBottom: '4px' }}
                >
                  Preferred Categories
                </label>
                <input
                  id="preferred-categories-input"
                  type="text"
                  className="input"
                  value={preferredCategoriesText}
                  onChange={(e) => setPreferredCategoriesText(e.target.value)}
                  placeholder="Howto & Style, Education"
                />
              </div>
              <div>
                <label
                  htmlFor="excluded-categories-input"
                  style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)', marginBottom: '4px' }}
                >
                  Excluded Categories
                </label>
                <input
                  id="excluded-categories-input"
                  type="text"
                  className="input"
                  value={excludedCategoriesText}
                  onChange={(e) => setExcludedCategoriesText(e.target.value)}
                  placeholder="None"
                />
              </div>
            </div>
          )}

          {validationError && (
            <p
              role="alert"
              style={{
                margin: 0,
                padding: '10px 12px',
                borderRadius: 'var(--radius-md)',
                background: 'var(--status-danger-soft)',
                color: 'var(--status-danger)',
                fontSize: '13px',
              }}
            >
              {validationError}
            </p>
          )}
        </div>
      </form>
    </section>
  );
}
