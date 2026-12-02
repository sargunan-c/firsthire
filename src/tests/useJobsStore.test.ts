import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { INITIAL_MOCK_JOBS } from '@/data/mockJobs';
import { getPendingActions, getSavedJobRecords } from '@/services/database/indexedDb';
import { useJobsStore } from '@/stores/useJobsStore';

const server = setupServer();

beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

describe('useJobsStore optimistic save, rollback, and offline queue', () => {
  beforeEach(() => {
    useJobsStore.setState({
      jobs: INITIAL_MOCK_JOBS.slice(0, 10),
      pendingLiveJobs: [],
      savedJobIds: [],
      savedJobsById: {},
      inFlightSaveIds: {},
      isOffline: false,
      syncError: null,
      pendingSyncCount: 0,
    });
  });

  it('optimistically saves a job and persists to IndexedDB on server success', async () => {
    const job = INITIAL_MOCK_JOBS[0]!;
    server.use(
      http.post(`http://localhost:4000/api/jobs/${job.id}/save`, () => {
        return HttpResponse.json({ jobId: job.id, saved: true });
      }),
    );

    await useJobsStore.getState().toggleSaveJob(job);

    expect(useJobsStore.getState().savedJobIds).toContain(job.id);
    expect(useJobsStore.getState().syncError).toBeNull();

    const savedInDb = await getSavedJobRecords();
    expect(savedInDb.some((r) => r.jobId === job.id)).toBe(true);
  });

  it('rolls back optimistic save and sets syncError when server fails', async () => {
    const job = INITIAL_MOCK_JOBS[3]!;
    server.use(
      http.post(`http://localhost:4000/api/jobs/${job.id}/save`, () => {
        return HttpResponse.json({ error: 'Service unavailable' }, { status: 503 });
      }),
    );

    await useJobsStore.getState().toggleSaveJob(job);

    expect(useJobsStore.getState().savedJobIds).not.toContain(job.id);
    expect(useJobsStore.getState().syncError).toContain('rolled back');

    const savedInDb = await getSavedJobRecords();
    expect(savedInDb.some((r) => r.jobId === job.id)).toBe(false);
  });

  it('queues offline save actions and replays them when connectivity returns', async () => {
    const job = INITIAL_MOCK_JOBS[4]!;
    useJobsStore.setState({ isOffline: true });

    await useJobsStore.getState().toggleSaveJob(job);

    expect(useJobsStore.getState().savedJobIds).toContain(job.id);
    expect(useJobsStore.getState().pendingSyncCount).toBe(1);

    const pending = await getPendingActions();
    expect(pending.some((a) => a.jobId === job.id && a.type === 'SAVE_JOB')).toBe(true);

    // Simulate reconnect
    let syncedCount = 0;
    server.use(
      http.post(`http://localhost:4000/api/jobs/${job.id}/save`, () => {
        syncedCount += 1;
        return HttpResponse.json({ jobId: job.id, saved: true });
      }),
    );

    useJobsStore.setState({ isOffline: false });
    await useJobsStore.getState().syncPendingActions();

    expect(syncedCount).toBe(1);
    expect(useJobsStore.getState().pendingSyncCount).toBe(0);
  });

  it('prevents duplicate live job IDs when enqueueing and flushing', () => {
    const liveJob = { ...INITIAL_MOCK_JOBS[0]!, id: 'job-live-unique-1' };
    useJobsStore.getState().enqueueLiveJob(liveJob);
    useJobsStore.getState().enqueueLiveJob(liveJob);

    expect(useJobsStore.getState().pendingLiveJobs).toHaveLength(1);

    useJobsStore.getState().flushPendingLiveJobs();
    expect(useJobsStore.getState().pendingLiveJobs).toHaveLength(0);
    expect(useJobsStore.getState().jobs[0]!.id).toBe('job-live-unique-1');
  });
});
