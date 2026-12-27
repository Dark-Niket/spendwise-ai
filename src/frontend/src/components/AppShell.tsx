import type { ReactNode } from 'react';
import { Moon, ShieldCheck, Sun } from 'lucide-react';

export type ActiveView = 'landing' | 'workspace';
export type ThemeMode = 'dark' | 'light';
export type ColorPaletteId = 'terracotta' | 'ocean' | 'emerald' | 'plum' | 'slate' | 'amber';
export type ThemeId = `${ThemeMode}-${ColorPaletteId}`;

export const PALETTE_OPTIONS: { id: ColorPaletteId; label: string; swatch: string }[] = [
  { id: 'terracotta', label: 'Terracotta', swatch: '#e2442d' },
  { id: 'ocean', label: 'Oceanic', swatch: '#0ea5e9' },
  { id: 'emerald', label: 'Emerald', swatch: '#10b981' },
  { id: 'plum', label: 'Velvet Plum', swatch: '#a855f7' },
  { id: 'slate', label: 'Swiss Slate', swatch: '#0f766e' },
  { id: 'amber', label: 'Solar Amber', swatch: '#d97706' },
];

export function parseThemeId(theme: ThemeId): { mode: ThemeMode; palette: ColorPaletteId } {
  const [rawMode, rawPalette] = theme.split('-') as [ThemeMode, ColorPaletteId];
  const mode: ThemeMode = rawMode === 'dark' ? 'dark' : 'light';
  const validPalettes = new Set<ColorPaletteId>(PALETTE_OPTIONS.map((p) => p.id));
  const palette: ColorPaletteId = validPalettes.has(rawPalette) ? rawPalette : 'terracotta';
  return { mode, palette };
}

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

  const { mode, palette } = parseThemeId(theme);
  const currentPalette = PALETTE_OPTIONS.find((p) => p.id === palette) ?? PALETTE_OPTIONS[0];

  const handleToggleMode = () => {
    const nextMode: ThemeMode = mode === 'dark' ? 'light' : 'dark';
    onChangeTheme(`${nextMode}-${palette}`);
  };

  const handlePaletteChange = (nextPalette: ColorPaletteId) => {
    onChangeTheme(`${mode}-${nextPalette}`);
  };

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
            <button
              type="button"
              className="btn btn-sm theme-mode-toggle"
              onClick={handleToggleMode}
              aria-label={`Switch to ${mode === 'dark' ? 'light' : 'dark'} mode`}
              aria-pressed={mode === 'dark'}
              title={mode === 'dark' ? 'Dark mode active (click for Light)' : 'Light mode active (click for Dark)'}
            >
              {mode === 'dark' ? (
                <Moon size={15} strokeWidth={1.85} aria-hidden="true" />
              ) : (
                <Sun size={15} strokeWidth={1.85} aria-hidden="true" />
              )}
              <span>{mode === 'dark' ? 'Dark' : 'Light'}</span>
            </button>

            <div className="palette-select-wrap">
              <span
                className="palette-swatch-dot"
                style={{ backgroundColor: currentPalette.swatch }}
                aria-hidden="true"
              />
              <label htmlFor="palette-selector" className="sr-only">
                Color palette
              </label>
              <select
                id="palette-selector"
                className="theme-select"
                value={palette}
                onChange={(e) => handlePaletteChange(e.target.value as ColorPaletteId)}
                aria-label="Color palette"
              >
                {PALETTE_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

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
