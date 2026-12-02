import { INITIAL_MOCK_JOBS } from '@/data/mockJobs';
import type { Job } from '@/types/job';

const rawApiUrl = (import.meta.env.VITE_API_URL as string | undefined) || 'http://localhost:4000';
const API_BASE_URL = rawApiUrl.replace(/\/+$/, '');

export interface FetchJobsResponse {
  jobs: Job[];
  total: number;
  source: 'api' | 'fallback';
}

export async function fetchJobsFromApi(limit = 120, offset = 0): Promise<FetchJobsResponse> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 3500);

  try {
    const response = await fetch(`${API_BASE_URL}/api/jobs?limit=${limit}&offset=${offset}`, {
      signal: controller.signal,
    });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const data = (await response.json()) as { jobs?: Job[]; total?: number };
    if (!Array.isArray(data.jobs)) {
      throw new Error('Malformed jobs response');
    }
    return {
      jobs: data.jobs,
      total: typeof data.total === 'number' ? data.total : data.jobs.length,
      source: 'api',
    };
  } catch {
    const slice = INITIAL_MOCK_JOBS.slice(offset, offset + limit);
    return {
      jobs: slice,
      total: INITIAL_MOCK_JOBS.length,
      source: 'fallback',
    };
  } finally {
    clearTimeout(timeoutId);
  }
}

export async function syncSaveJobToServer(jobId: string, saved: boolean): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/api/jobs/${encodeURIComponent(jobId)}/save`, {
    method: saved ? 'POST' : 'DELETE',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error(`Sync failed with status ${response.status}`);
  }
}
