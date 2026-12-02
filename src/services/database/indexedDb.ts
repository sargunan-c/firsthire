import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type { Job, PendingAction, SavedJobRecord } from '@/types/job';

export const DB_NAME = 'firsthire-db';
export const DB_VERSION = 1;

interface MetadataRecord {
  key: string;
  value: unknown;
  updatedAt: string;
}

interface FirstHireDB extends DBSchema {
  jobs: {
    key: string;
    value: Job;
    indexes: { 'by-postedAt': string };
  };
  savedJobs: {
    key: string;
    value: SavedJobRecord;
    indexes: { 'by-savedAt': string };
  };
  pendingActions: {
    key: string;
    value: PendingAction;
    indexes: { 'by-createdAt': string; 'by-jobId': string };
  };
  metadata: {
    key: string;
    value: MetadataRecord;
  };
}

let dbPromise: Promise<IDBPDatabase<FirstHireDB>> | null = null;

export function resetDbConnectionForTests(): void {
  dbPromise = null;
}

export async function getDb(): Promise<IDBPDatabase<FirstHireDB>> {
  if (!dbPromise) {
    dbPromise = openDB<FirstHireDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('jobs')) {
          const jobStore = db.createObjectStore('jobs', { keyPath: 'id' });
          jobStore.createIndex('by-postedAt', 'postedAt');
        }
        if (!db.objectStoreNames.contains('savedJobs')) {
          const savedStore = db.createObjectStore('savedJobs', { keyPath: 'jobId' });
          savedStore.createIndex('by-savedAt', 'savedAt');
        }
        if (!db.objectStoreNames.contains('pendingActions')) {
          const pendingStore = db.createObjectStore('pendingActions', { keyPath: 'id' });
          pendingStore.createIndex('by-createdAt', 'createdAt');
          pendingStore.createIndex('by-jobId', 'jobId');
        }
        if (!db.objectStoreNames.contains('metadata')) {
          db.createObjectStore('metadata', { keyPath: 'key' });
        }
      },
    });
  }
  return dbPromise;
}

export async function cacheJobs(jobs: Job[], maxCached = 200): Promise<void> {
  if (jobs.length === 0) return;
  try {
    const db = await getDb();
    const tx = db.transaction('jobs', 'readwrite');
    const unique = new Map<string, Job>();
    for (const job of jobs) {
      unique.set(job.id, job);
    }
    const sorted = Array.from(unique.values())
      .sort((a, b) => new Date(b.postedAt).getTime() - new Date(a.postedAt).getTime())
      .slice(0, maxCached);

    await tx.store.clear();
    for (const job of sorted) {
      await tx.store.put(job);
    }
    await tx.done;

    await setMetadata('lastJobsSync', new Date().toISOString());
  } catch (error) {
    console.error('[IndexedDB] Failed to cache jobs:', error);
  }
}

export async function getCachedJobs(): Promise<Job[]> {
  try {
    const db = await getDb();
    const all = await db.getAll('jobs');
    return all.sort((a, b) => new Date(b.postedAt).getTime() - new Date(a.postedAt).getTime());
  } catch (error) {
    console.error('[IndexedDB] Failed to read cached jobs:', error);
    return [];
  }
}

export async function saveJobRecord(job: Job): Promise<void> {
  try {
    const db = await getDb();
    const record: SavedJobRecord = {
      jobId: job.id,
      savedAt: new Date().toISOString(),
      job,
    };
    await db.put('savedJobs', record);
  } catch (error) {
    console.error('[IndexedDB] Failed to save job record:', error);
    throw error;
  }
}

export async function removeSavedJobRecord(jobId: string): Promise<void> {
  try {
    const db = await getDb();
    await db.delete('savedJobs', jobId);
  } catch (error) {
    console.error('[IndexedDB] Failed to remove saved job record:', error);
    throw error;
  }
}

export async function getSavedJobRecords(): Promise<SavedJobRecord[]> {
  try {
    const db = await getDb();
    const records = await db.getAll('savedJobs');
    return records.sort((a, b) => new Date(b.savedAt).getTime() - new Date(a.savedAt).getTime());
  } catch (error) {
    console.error('[IndexedDB] Failed to get saved job records:', error);
    return [];
  }
}

export async function queuePendingAction(action: PendingAction): Promise<void> {
  try {
    const db = await getDb();
    const tx = db.transaction('pendingActions', 'readwrite');
    const index = tx.store.index('by-jobId');
    const existingKeys = await index.getAllKeys(action.jobId);
    // Replace any older pending action for the same jobId to prevent duplicate/conflicting replays
    for (const key of existingKeys) {
      await tx.store.delete(key);
    }
    await tx.store.put(action);
    await tx.done;
  } catch (error) {
    console.error('[IndexedDB] Failed to queue pending action:', error);
    throw error;
  }
}

export async function getPendingActions(): Promise<PendingAction[]> {
  try {
    const db = await getDb();
    const actions = await db.getAll('pendingActions');
    return actions.sort(
      (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
    );
  } catch (error) {
    console.error('[IndexedDB] Failed to read pending actions:', error);
    return [];
  }
}

export async function removePendingAction(id: string): Promise<void> {
  try {
    const db = await getDb();
    await db.delete('pendingActions', id);
  } catch (error) {
    console.error('[IndexedDB] Failed to remove pending action:', error);
  }
}

export async function setMetadata(key: string, value: unknown): Promise<void> {
  try {
    const db = await getDb();
    await db.put('metadata', {
      key,
      value,
      updatedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error('[IndexedDB] Failed to set metadata:', error);
  }
}

export async function getMetadata<T = unknown>(key: string): Promise<T | null> {
  try {
    const db = await getDb();
    const record = await db.get('metadata', key);
    return record ? (record.value as T) : null;
  } catch (error) {
    console.error('[IndexedDB] Failed to get metadata:', error);
    return null;
  }
}
