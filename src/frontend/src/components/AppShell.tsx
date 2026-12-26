import type { ReactNode } from 'react';
import { ShieldCheck } from 'lucide-react';

export type ActiveView = 'landing' | 'workspace';
export type ThemeId = 'dark-graphite' | 'dark-ink' | 'light-paper' | 'light-swiss';

export const THEME_OPTIONS: { id: ThemeId; label: string }[] = [
  { id: 'dark-graphite', label: 'Dark · Graphite' },
  { id: 'dark-ink', label: 'Dark · Midnight Ink' },
  { id: 'light-paper', label: 'Light · Editorial Paper' },
  { id: 'light-swiss', label: 'Light · Swiss Studio' },
];

interface AppShellProps {
  activeView: ActiveView;
  onChangeView: (view: ActiveView) => void;
  theme: ThemeId;
  onChangeTheme: (theme: ThemeId) => void;
  isMockMode: boolean;
  onToggleMockMode: () => void;
  apiStatusLabel: string;
  children: ReactNode;
}

export function AppShell({
  activeView,
  onChangeView,
  theme,
  onChangeTheme,
  isMockMode,
  onToggleMockMode,
  apiStatusLabel,
  children,
}: AppShellProps) {
  const isOnline = apiStatusLabel === 'Backend Online';

  return (
    <div className="app-shell">
      <div className="top-promo-strip">
        <div className="top-promo-inner">
          <span>
            A calibrated budget starts with evidence.{' '}
            <strong style={{ color: 'var(--accent-text)', fontWeight: 600 }}>
              3-Agent Allocation Engine
            </strong>
          </span>
          <span className="mono">Interactive planner · Simulated creator fees</span>
        </div>
      </div>

      <header className="app-header">
        <div className="app-header-inner">
          <div style={{ display: 'flex', alignItems: 'center', gap: '24px', flexWrap: 'wrap' }}>
            <div className="brand">
              <div className="brand-mark" aria-hidden="true">
                SW
              </div>
              <div>
                <h1 className="brand-title">SpendWise</h1>
                <p className="brand-subtitle">Creator Campaign Strategist</p>
              </div>
            </div>

            <nav aria-label="Primary navigation" style={{ display: 'flex', gap: '6px' }}>
              <button
                type="button"
                className={`btn btn-sm ${activeView === 'landing' ? 'nav-pill-active' : 'btn-ghost'}`}
                onClick={() => onChangeView('landing')}
                aria-current={activeView === 'landing' ? 'page' : undefined}
              >
                Overview
              </button>
              <button
                type="button"
                className={`btn btn-sm ${activeView === 'workspace' ? 'nav-pill-active' : 'btn-ghost'}`}
                onClick={() => onChangeView('workspace')}
                aria-current={activeView === 'workspace' ? 'page' : undefined}
              >
                Workspace
              </button>
            </nav>
          </div>

          <div className="header-meta">
            <label htmlFor="theme-selector" className="sr-only">
              Color theme
            </label>
            <select
              id="theme-selector"
              className="theme-select"
              value={theme}
              onChange={(e) => onChangeTheme(e.target.value as ThemeId)}
              aria-label="Color theme"
            >
              {THEME_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>

            <span className="status-inline" title="Backend connection status">
              <span
                className={`status-dot ${
                  isMockMode
                    ? 'status-dot-warning'
                    : isOnline
                      ? 'status-dot-success'
                      : 'status-dot-danger'
                }`}
                aria-hidden="true"
              />
              {apiStatusLabel}
            </span>

            <button
              type="button"
              className="btn btn-sm"
              onClick={onToggleMockMode}
              aria-pressed={isMockMode}
              title="Switch between live FastAPI backend and isolated mock fixtures"
            >
              {isMockMode ? 'Mock Fixture Mode' : 'Live API Mode'}
            </button>
          </div>
        </div>
      </header>

      <main className="app-main">{children}</main>

      <footer className="app-footer">
        <div className="app-footer-inner">
          <span className="status-inline">
            <ShieldCheck size={14} strokeWidth={1.5} aria-hidden="true" />
            Creator IDs are masked. Creator fees are simulated. Historical outcomes are crawl-time
            snapshots, not guaranteed 30-day views.
          </span>
          <span className="mono">EnCode IIT Guwahati × Live2.ai</span>
        </div>
        <div className="footer-watermark" aria-hidden="true">
          stay calibrated, spend wise.
        </div>
      </footer>
    </div>
  );
}
