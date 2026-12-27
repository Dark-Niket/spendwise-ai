import { buildMockRevision, MOCK_INITIAL_PLAN } from '../mocks/planFixtures';
import type {
  HealthResponse,
  ModelInfoResponse,
  PlanRequest,
  PlanResponse,
  ReviseRequest,
} from '../types/api';

const DEFAULT_BASE_URL = import.meta.env.DEV ? 'http://127.0.0.1:8000' : '';
const REQUEST_TIMEOUT_MS = 12000;

export class ApiError extends Error {
  status?: number;
  isTimeout: boolean;
  isNetwork: boolean;

  constructor(
    message: string,
    options?: { status?: number; isTimeout?: boolean; isNetwork?: boolean }
  ) {
    super(message);
    this.name = 'ApiError';
    this.status = options?.status;
    this.isTimeout = Boolean(options?.isTimeout);
    this.isNetwork = Boolean(options?.isNetwork);
  }
}

export function getApiBaseUrl(): string {
  const configured = import.meta.env.VITE_API_BASE_URL;
  return (configured && configured.trim().length > 0 ? configured : DEFAULT_BASE_URL).replace(
    /\/+$/,
    ''
  );
}

async function requestJson<T>(
  path: string,
  init?: RequestInit & { timeoutMs?: number }
): Promise<T> {
  const controller = new AbortController();
  const timeoutMs = init?.timeoutMs ?? REQUEST_TIMEOUT_MS;
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(`${getApiBaseUrl()}${path}`, {
      ...init,
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        ...(init?.headers ?? {}),
      },
    });

    if (!response.ok) {
      let detail = `Request failed with status ${response.status}`;
      try {
        const payload = (await response.json()) as { detail?: string; message?: string };
        if (payload.detail) detail = payload.detail;
        else if (payload.message) detail = payload.message;
      } catch {
        // Ignore non-JSON error body
      }
      throw new ApiError(detail, { status: response.status });
    }

    return (await response.json()) as T;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw new ApiError('Request timed out while waiting for the backend.', {
        isTimeout: true,
      });
    }
    throw new ApiError(
      'Unable to reach the SpendWise AI backend. Check that FastAPI is running or switch to Mock Fixture Mode.',
      { isNetwork: true }
    );
  } finally {
    window.clearTimeout(timer);
  }
}

export const apiClient = {
  async checkHealth(): Promise<HealthResponse> {
    return requestJson<HealthResponse>('/health', { method: 'GET', timeoutMs: 4000 });
  },

  async getModelInfo(): Promise<ModelInfoResponse> {
    return requestJson<ModelInfoResponse>('/api/v1/model/info', { method: 'GET' });
  },

  async createPlan(
    payload: PlanRequest,
    options?: { useMock?: boolean }
  ): Promise<PlanResponse> {
    if (options?.useMock) {
      return {
        ...MOCK_INITIAL_PLAN,
        budget: {
          ...MOCK_INITIAL_PLAN.budget,
          requested_inr: payload.budget_inr,
          remaining_inr: Math.max(
            0,
            payload.budget_inr - MOCK_INITIAL_PLAN.budget.allocated_inr
          ),
        },
      };
    }
    return requestJson<PlanResponse>('/api/v1/campaigns/plan', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async revisePlan(
    campaignId: string,
    payload: ReviseRequest,
    options?: { useMock?: boolean; currentPlan?: PlanResponse }
  ): Promise<PlanResponse> {
    if (options?.useMock && options.currentPlan) {
      return buildMockRevision(options.currentPlan, payload.instruction);
    }
    return requestJson<PlanResponse>(
      `/api/v1/campaigns/${encodeURIComponent(campaignId)}/revise`,
      {
        method: 'POST',
        body: JSON.stringify(payload),
      }
    );
  },

  async getCampaign(campaignId: string): Promise<PlanResponse> {
    return requestJson<PlanResponse>(
      `/api/v1/campaigns/${encodeURIComponent(campaignId)}`,
      { method: 'GET' }
    );
  },
};
