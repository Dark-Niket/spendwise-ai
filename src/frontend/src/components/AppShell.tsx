import type { ReactNode } from 'react';
import { ShieldCheck, Sparkles } from 'lucide-react';

interface AppShellProps {
  isMockMode: boolean;
  onToggleMockMode: () => void;
  apiStatusLabel: string;
  children: ReactNode;
}

export function AppShell({
  isMockMode,
  onToggleMockMode,
  apiStatusLabel,
  children,
}: AppShellProps) {
  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="app-header-inner">
          <div className="brand">
            <div className="brand-mark" aria-hidden="true">
              SW
            </div>
            <div>
              <h1 className="brand-title">SpendWise AI</h1>
              <p className="brand-subtitle">Creator Campaign Planning Copilot</p>
            </div>
          </div>

          <div className="header-meta">
            <span className="badge badge-indigo" title="Backend connection status">
              <Sparkles size={13} aria-hidden="true" />
              {apiStatusLabel}
            </span>
            <button
              type="button"
              className={`btn btn-sm ${isMockMode ? 'badge-warning' : ''}`}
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
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <ShieldCheck size={14} aria-hidden="true" />
            Creator IDs are masked. Creator fees are simulated. Historical outcomes are crawl-time snapshots, not guaranteed 30-day views.
          </span>
          <span>EnCode IIT Guwahati × Live2.ai — Spend It Right</span>
        </div>
      </footer>
    </div>
  );
}
