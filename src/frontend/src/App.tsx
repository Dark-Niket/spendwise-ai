import { useEffect, useState } from 'react';
import { AppShell, type ActiveView, type ThemeId } from './components/AppShell';
import { AgentEvidenceDrawer } from './features/campaign/AgentEvidenceDrawer';
import { BriefComposer } from './features/campaign/BriefComposer';
import { BudgetAllocationChart } from './features/campaign/BudgetAllocationChart';
import { BudgetSummaryBar } from './features/campaign/BudgetSummaryBar';
import { CreatorCard } from './features/campaign/CreatorCard';
import { DecisionExplanationPanel } from './features/campaign/DecisionExplanationPanel';
import { InferredBriefPanel } from './features/campaign/InferredBriefPanel';
import { PlanActionsBar } from './features/campaign/PlanActionsBar';
import {
  EmptyPlanState,
  ErrorPlanBanner,
  LoadingPlanState,
} from './features/campaign/PlanStates';
import { RevisionPanel } from './features/campaign/RevisionPanel';
import { LandingPage } from './features/landing/LandingPage';
import { ApiError, apiClient } from './lib/apiClient';
import type {
  ApprovalStatus,
  PlanRequest,
  PlanResponse,
  SavedCampaignSession,
} from './types/api';

const STORAGE_KEY = 'spendwise_saved_session_v1';
const THEME_STORAGE_KEY = 'spendwise_theme_v1';

export function App() {
  const [activeView, setActiveView] = useState<ActiveView>('landing');
  const [theme, setTheme] = useState<ThemeId>(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY) as ThemeId | null;
      return saved ?? 'dark-graphite';
    } catch {
      return 'dark-graphite';
    }
  });
  const [isMockMode, setIsMockMode] = useState(false);
  const [apiStatusLabel, setApiStatusLabel] = useState('Checking API…');
  const [lastRequest, setLastRequest] = useState<PlanRequest | null>(null);
  const [plan, setPlan] = useState<PlanResponse | null>(null);
  const [previousPlan, setPreviousPlan] = useState<PlanResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isRevising, setIsRevising] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [approvalStatus, setApprovalStatus] = useState<ApprovalStatus>('draft');
  const [isEvidenceOpen, setIsEvidenceOpen] = useState(false);
  const [draftRevision, setDraftRevision] = useState('');
  const [hasSavedSession, setHasSavedSession] = useState(() => {
    try {
      return Boolean(localStorage.getItem(STORAGE_KEY));
    } catch {
      return false;
    }
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  useEffect(() => {
    let active = true;
    apiClient
      .checkHealth()
      .then(() => {
        if (active) setApiStatusLabel('Backend Online');
      })
      .catch(() => {
        if (active) setApiStatusLabel('Backend Offline');
      });
    return () => {
      active = false;
    };
  }, []);

  const runPlanRequest = async (request: PlanRequest, forceMock?: boolean) => {
    const useMock = forceMock ?? isMockMode;
    setLastRequest(request);
    setIsLoading(true);
    setErrorMessage(null);
    setPreviousPlan(null);
    setApprovalStatus('draft');

    try {
      const response = await apiClient.createPlan(request, { useMock });
      setPlan(response);
      if (useMock) {
        setIsMockMode(true);
      }
    } catch (error) {
      const message =
        error instanceof ApiError
          ? error.message
          : 'Unexpected error while generating the campaign plan.';
      setErrorMessage(message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRevise = async (instruction: string) => {
    if (!plan) return;
    setIsRevising(true);
    setErrorMessage(null);
    setApprovalStatus('draft');

    try {
      const revised = await apiClient.revisePlan(
        plan.campaign_id,
        { instruction },
        { useMock: isMockMode, currentPlan: plan }
      );
      setPreviousPlan(plan);
      setPlan(revised);
    } catch (error) {
      const message =
        error instanceof ApiError
          ? error.message
          : 'Unexpected error while revising the campaign plan.';
      setErrorMessage(message);
    } finally {
      setIsRevising(false);
    }
  };

  const handleSaveSession = () => {
    if (!plan) return;
    const session: SavedCampaignSession = {
      plan,
      previousPlan,
      approvalStatus: approvalStatus === 'approved' ? 'approved' : 'saved',
      savedAt: new Date().toISOString(),
      isMock: isMockMode,
    };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
      setHasSavedSession(true);
      if (approvalStatus === 'draft') {
        setApprovalStatus('saved');
      }
    } catch {
      // Ignore storage quota errors
    }
  };

  const handleLoadSavedSession = () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as SavedCampaignSession;
      setPlan(parsed.plan);
      setPreviousPlan(parsed.previousPlan);
      setApprovalStatus(parsed.approvalStatus);
      setIsMockMode(parsed.isMock);
      setErrorMessage(null);
    } catch {
      setErrorMessage('Saved session could not be parsed.');
    }
  };

  const handleUseMockPreview = () => {
    setIsMockMode(true);
    const fallbackRequest: PlanRequest = lastRequest ?? {
      brief:
        'We are launching a sunscreen for college students. We have ₹10 lakh. Prioritize reach and engagement.',
      budget_inr: 1000000,
    };
    void runPlanRequest(fallbackRequest, true);
  };

  const handleOpenFromLanding = (withMockDemo = false) => {
    setActiveView('workspace');
    if (withMockDemo) {
      setIsMockMode(true);
      void runPlanRequest(
        {
          brief:
            'We are launching a sunscreen for college students. We have ₹10 lakh. Prioritize reach and engagement.',
          budget_inr: 1000000,
        },
        true
      );
    }
  };

  return (
    <AppShell
      activeView={activeView}
      onChangeView={setActiveView}
      theme={theme}
      onChangeTheme={setTheme}
      isMockMode={isMockMode}
      onToggleMockMode={() => setIsMockMode((prev) => !prev)}
      apiStatusLabel={isMockMode ? 'Mock Fixture Mode' : apiStatusLabel}
    >
      {activeView === 'landing' ? (
        <LandingPage onOpenWorkspace={handleOpenFromLanding} />
      ) : (
        <>
          <BriefComposer
            isLoading={isLoading}
            hasSavedSession={hasSavedSession}
            onSubmit={(req) => void runPlanRequest(req)}
            onLoadSavedSession={handleLoadSavedSession}
          />

          {errorMessage && (
            <ErrorPlanBanner
              message={errorMessage}
              onRetry={() => {
                if (lastRequest) void runPlanRequest(lastRequest, false);
              }}
              onUseMockPreview={handleUseMockPreview}
            />
          )}

          {isLoading && <LoadingPlanState />}

          {!isLoading && !plan && !errorMessage && <EmptyPlanState />}

          {!isLoading && plan && (
            <>
              <PlanActionsBar
                plan={plan}
                approvalStatus={approvalStatus}
                onApprove={() => setApprovalStatus('approved')}
                onSaveSession={handleSaveSession}
                onOpenEvidence={() => setIsEvidenceOpen(true)}
              />

              <InferredBriefPanel summary={plan.brief_summary} />

              <BudgetSummaryBar
                budget={plan.budget}
                recommendations={plan.recommendations}
                comparison={plan.comparison}
                isMock={isMockMode}
              />

              <div className="plan-grid">
                <section aria-labelledby="creator-allocations-heading">
                  <div className="section-header" style={{ marginBottom: '12px' }}>
                    <div>
                      <h3 id="creator-allocations-heading" className="section-title">
                        Recommended creator portfolio
                      </h3>
                      <p className="section-subtitle">
                        Masked creator identifiers with simulated fees and crawl-snapshot view
                        intervals
                      </p>
                    </div>
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={() => setIsEvidenceOpen(true)}
                    >
                      View 3-Agent Evidence
                    </button>
                  </div>

                  <div className="creator-list">
                    {plan.recommendations.map((creator) => (
                      <CreatorCard
                        key={creator.masked_creator_id}
                        creator={creator}
                        totalBudgetInr={plan.budget.requested_inr}
                        onChallengeCreator={(creatorId) =>
                          setDraftRevision(
                            `Why is ${creatorId} in this plan and what are the risks?`
                          )
                        }
                      />
                    ))}
                  </div>
                </section>

                <div style={{ display: 'grid', gap: '24px' }}>
                  <BudgetAllocationChart
                    recommendations={plan.recommendations}
                    budget={plan.budget}
                  />
                </div>
              </div>

              <DecisionExplanationPanel
                explanation={plan.decision_explanation}
                dataNotice={plan.data_notice}
              />

              <RevisionPanel
                plan={plan}
                previousPlan={previousPlan}
                draftInstruction={draftRevision}
                isRevising={isRevising}
                onRevise={(inst) => void handleRevise(inst)}
              />

              <AgentEvidenceDrawer
                isOpen={isEvidenceOpen}
                onClose={() => setIsEvidenceOpen(false)}
                agentSummary={plan.agent_summary}
                recommendations={plan.recommendations}
              />
            </>
          )}
        </>
      )}
    </AppShell>
  );
}

export default App;
