import type { ReactNode } from 'react';
import { ShieldCheck } from 'lucide-react';

export type ActiveView = 'landing' | 'workspace';

interface AppShellProps {
  activeView: ActiveView;
  onChangeView: (view: ActiveView) => void;
  isMockMode: boolean;
  onToggleMockMode: () => void;
  apiStatusLabel: string;
  children: ReactNode;
}

export function AppShell({
  activeView,
  onChangeView,
  isMockMode,
  onToggleMockMode,
  apiStatusLabel,
  children,
}: AppShellProps) {
  const isOnline = apiStatusLabel === 'Backend Online';

  return (
    <div className="app-shell">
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

            <nav aria-label="Primary navigation" style={{ display: 'flex', gap: '4px' }}>
              <button
                type="button"
                className={`btn btn-sm ${activeView === 'landing' ? '' : 'btn-ghost'}`}
                onClick={() => onChangeView('landing')}
                aria-current={activeView === 'landing' ? 'page' : undefined}
              >
                Overview
              </button>
              <button
                type="button"
                className={`btn btn-sm ${activeView === 'workspace' ? '' : 'btn-ghost'}`}
                onClick={() => onChangeView('workspace')}
                aria-current={activeView === 'workspace' ? 'page' : undefined}
              >
                Workspace
              </button>
            </nav>
          </div>

          <div className="header-meta">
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
      </footer>
    </div>
  );
}
