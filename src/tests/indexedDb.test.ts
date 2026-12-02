import { describe, expect, it } from 'vitest';
import { INITIAL_MOCK_JOBS } from '@/data/mockJobs';
import {
  cacheJobs,
  getCachedJobs,
  getPendingActions,
  getSavedJobRecords,
  queuePendingAction,
  removePendingAction,
  removeSavedJobRecord,
  saveJobRecord,
} from '@/services/database/indexedDb';

describe('IndexedDB persistence service', () => {
  it('caches and retrieves deduplicated jobs', async () => {
    const sample = INITIAL_MOCK_JOBS.slice(0, 5);
    await cacheJobs([...sample, sample[0]!]);

    const cached = await getCachedJobs();
    expect(cached).toHaveLength(5);
  });

  it('persists and removes saved job records', async () => {
    const job = INITIAL_MOCK_JOBS[1]!;
    await saveJobRecord(job);

    let saved = await getSavedJobRecords();
    expect(saved.some((r) => r.jobId === job.id)).toBe(true);

    await removeSavedJobRecord(job.id);
    saved = await getSavedJobRecords();
    expect(saved.some((r) => r.jobId === job.id)).toBe(false);
  });

  it('queues pending actions and deduplicates by jobId', async () => {
    const job = INITIAL_MOCK_JOBS[2]!;
    await queuePendingAction({
      id: 'act-1',
      type: 'SAVE_JOB',
      jobId: job.id,
      job,
      createdAt: new Date('2026-12-02T10:00:00.000Z').toISOString(),
      retryCount: 0,
    });

    await queuePendingAction({
      id: 'act-2',
      type: 'UNSAVE_JOB',
      jobId: job.id,
      createdAt: new Date('2026-12-02T10:01:00.000Z').toISOString(),
      retryCount: 0,
    });

    const pending = await getPendingActions();
    const forJob = pending.filter((p) => p.jobId === job.id);
    expect(forJob).toHaveLength(1);
    expect(forJob[0]!.type).toBe('UNSAVE_JOB');

    await removePendingAction('act-2');
    const afterRemove = await getPendingActions();
    expect(afterRemove.some((p) => p.id === 'act-2')).toBe(false);
  });
});
