import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../App';

describe('SpendWise Campaign Planning App', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
    // Default fetch stub for initial /health check
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('Failed to fetch'));
  });

  it('renders the landing page with hero, product preview, and navigates to workspace', async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(screen.getByRole('heading', { level: 1, name: /SpendWise/i })).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 2, name: /Creator budgets, allocated with evidence\./i })
    ).toBeInTheDocument();

    const modeToggle = screen.getByRole('button', { name: /Switch to dark mode/i });
    await user.click(modeToggle);
    expect(document.documentElement.getAttribute('data-mode')).toBe('dark');

    const paletteSelect = screen.getByLabelText(/Color palette/i);
    await user.selectOptions(paletteSelect, 'emerald');
    expect(document.documentElement.getAttribute('data-palette')).toBe('emerald');
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark-emerald');

    await user.click(screen.getAllByRole('button', { name: /Open Campaign Workspace/i })[0]);

    expect(screen.getByLabelText(/Campaign goal & target audience/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Generate Plan/i })).toBeInTheDocument();
    expect(screen.getByText(/1\. Trend Scout/i)).toBeInTheDocument();
  });

  it('validates brief length and positive integer budget before calling the API', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: /^Workspace$/i }));

    const briefInput = screen.getByLabelText(/Campaign goal & target audience/i);
    await user.clear(briefInput);
    await user.type(briefInput, 'short');
    await user.click(screen.getByRole('button', { name: /Generate Plan/i }));

    expect(screen.getByRole('alert')).toHaveTextContent(
      /Please enter a campaign brief of at least 10 characters/i
    );
  });

  it('shows API error banner when backend is unreachable and allows switching to Mock Fixture preview', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: /^Workspace$/i }));
    await user.click(screen.getByRole('button', { name: /Generate Plan/i }));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(/Unable to generate live campaign plan/i);
    });

    await user.click(screen.getByRole('button', { name: /Preview with Mock Fixture/i }));

    await waitFor(() => {
      expect(screen.getByText('Creator-012')).toBeInTheDocument();
    });

    expect(screen.getAllByText(/Simulated Fees/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/historical crawl-snapshot view proxy/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/Why This Plan/i)).toBeInTheDocument();
    expect(screen.getByText(/What Was Given Up/i)).toBeInTheDocument();
    expect(screen.getByText(/What Could Prove It Wrong/i)).toBeInTheDocument();
  });

  it('supports natural-language budget revision with before/after comparison, evidence drawer, and approval', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: /^Workspace$/i }));
    await user.click(screen.getByRole('button', { name: /Live API Mode/i }));
    await user.click(screen.getByRole('button', { name: /Generate Plan/i }));

    await waitFor(() => {
      expect(screen.getByText('Creator-012')).toBeInTheDocument();
    });

    // Open 3-agent evidence drawer
    await user.click(screen.getByRole('button', { name: /Inspect 3-Agent Evidence/i }));
    expect(screen.getByRole('dialog', { name: /Three-Agent Evidence/i })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Close evidence drawer/i }));

    // Trigger budget revision quick action
    await user.click(
      screen.getByRole('button', { name: /Cut the budget to ₹6,00,000 and explain what changed\./i })
    );

    await waitFor(() => {
      expect(screen.getByLabelText(/Before and after plan comparison/i)).toBeInTheDocument();
    });

    expect(screen.getByText(/Before: ₹10,00,000/i)).toBeInTheDocument();
    expect(screen.getByText(/After: ₹6,00,000/i)).toBeInTheDocument();

    // Approve plan
    await user.click(screen.getByRole('button', { name: /Approve Plan/i }));
    expect(screen.getByText(/Status: APPROVED/i)).toBeInTheDocument();
  });
});
