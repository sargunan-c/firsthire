import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { DEFAULT_FILTERS, type JobFilters, type SortOption } from '@/types/filters';
import type {
  EmploymentType,
  ExperienceLevel,
  Job,
  PendingAction,
  WorkplaceType,
} from '@/types/job';
import type { ConnectionStatus } from '@/types/websocket';
import { fetchJobsFromApi, syncSaveJobToServer } from '@/services/api/jobsApi';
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

export interface JobsStoreState {
  jobs: Job[];
  pendingLiveJobs: Job[];
  searchQuery: string;
  filters: JobFilters;
  sortBy: SortOption;
  savedJobIds: string[];
  savedJobsById: Record<string, Job>;
  inFlightSaveIds: Record<string, boolean>;
  connectionStatus: ConnectionStatus;
  isLoading: boolean;
  isOffline: boolean;
  feedError: string | null;
  syncError: string | null;
  pendingSyncCount: number;
  visibleCount: number;
  hasInitialized: boolean;

  initializeApp: () => Promise<void>;
  setSearchQuery: (query: string) => void;
  setLocationFilter: (location: string) => void;
  toggleExperienceFilter: (level: ExperienceLevel) => void;
  toggleEmploymentFilter: (type: EmploymentType) => void;
  toggleWorkplaceFilter: (type: WorkplaceType) => void;
  setSalaryMinFilter: (salaryMin: number | null) => void;
  clearFilters: () => void;
  setSortBy: (sortBy: SortOption) => void;
  setConnectionStatus: (status: ConnectionStatus) => void;
  setOfflineStatus: (isOffline: boolean) => void;
  clearSyncError: () => void;
  loadMoreJobs: () => void;

  enqueueLiveJob: (job: Job) => void;
  flushPendingLiveJobs: () => void;
  toggleSaveJob: (job: Job) => Promise<void>;
  syncPendingActions: () => Promise<void>;
}

let isSyncingQueue = false;

export const useJobsStore = create<JobsStoreState>()(
  persist(
    (set, get) => ({
      jobs: [],
      pendingLiveJobs: [],
      searchQuery: '',
      filters: DEFAULT_FILTERS,
      sortBy: 'newest',
      savedJobIds: [],
      savedJobsById: {},
      inFlightSaveIds: {},
      connectionStatus: 'disconnected',
      isLoading: true,
      isOffline: typeof navigator !== 'undefined' ? !navigator.onLine : false,
      feedError: null,
      syncError: null,
      pendingSyncCount: 0,
      visibleCount: 24,
      hasInitialized: false,

      initializeApp: async () => {
        set({ isLoading: true, feedError: null });
        try {
          const [savedRecords, pendingActions, cachedJobs] = await Promise.all([
            getSavedJobRecords(),
            getPendingActions(),
            getCachedJobs(),
          ]);

          const savedJobIds = savedRecords.map((r) => r.jobId);
          const savedJobsById: Record<string, Job> = {};
          for (const rec of savedRecords) {
            savedJobsById[rec.jobId] = rec.job;
          }

          if (cachedJobs.length > 0) {
            set({
              jobs: cachedJobs,
              savedJobIds,
              savedJobsById,
              pendingSyncCount: pendingActions.length,
              isLoading: false,
            });
          } else {
            set({
              savedJobIds,
              savedJobsById,
              pendingSyncCount: pendingActions.length,
            });
          }

          const isOnline = typeof navigator === 'undefined' ? true : navigator.onLine;
          if (isOnline) {
            const { jobs } = await fetchJobsFromApi(120, 0);
            set((state) => {
              const existingIds = new Set(jobs.map((j) => j.id));
              const liveExtras = state.jobs.filter(
                (j) => j.id.startsWith('job-live-') && !existingIds.has(j.id),
              );
              const merged = [...liveExtras, ...jobs];
              void cacheJobs(merged);
              return {
                jobs: merged,
                isLoading: false,
                hasInitialized: true,
              };
            });

            if (pendingActions.length > 0) {
              await get().syncPendingActions();
            }
          } else {
            if (cachedJobs.length === 0) {
              const { jobs } = await fetchJobsFromApi(120, 0);
              await cacheJobs(jobs);
              set({ jobs, isLoading: false, hasInitialized: true });
            } else {
              set({ isLoading: false, hasInitialized: true });
            }
          }
        } catch (error) {
          console.error('[Store] Initialization failed:', error);
          set({
            isLoading: false,
            feedError: 'Unable to load job opportunities. Please try again.',
            hasInitialized: true,
          });
        }
      },

      setSearchQuery: (searchQuery) => set({ searchQuery, visibleCount: 24 }),

      setLocationFilter: (location) =>
        set((state) => ({
          filters: { ...state.filters, location },
          visibleCount: 24,
        })),

      toggleExperienceFilter: (level) =>
        set((state) => {
          const exists = state.filters.experienceLevels.includes(level);
          const experienceLevels = exists
            ? state.filters.experienceLevels.filter((item) => item !== level)
            : [...state.filters.experienceLevels, level];
          return {
            filters: { ...state.filters, experienceLevels },
            visibleCount: 24,
          };
        }),

      toggleEmploymentFilter: (type) =>
        set((state) => {
          const exists = state.filters.employmentTypes.includes(type);
          const employmentTypes = exists
            ? state.filters.employmentTypes.filter((item) => item !== type)
            : [...state.filters.employmentTypes, type];
          return {
            filters: { ...state.filters, employmentTypes },
            visibleCount: 24,
          };
        }),

      toggleWorkplaceFilter: (type) =>
        set((state) => {
          const exists = state.filters.workplaceTypes.includes(type);
          const workplaceTypes = exists
            ? state.filters.workplaceTypes.filter((item) => item !== type)
            : [...state.filters.workplaceTypes, type];
          return {
            filters: { ...state.filters, workplaceTypes },
            visibleCount: 24,
          };
        }),

      setSalaryMinFilter: (salaryMin) =>
        set((state) => ({
          filters: { ...state.filters, salaryMin },
          visibleCount: 24,
        })),

      clearFilters: () =>
        set({
          searchQuery: '',
          filters: DEFAULT_FILTERS,
          visibleCount: 24,
        }),

      setSortBy: (sortBy) => set({ sortBy }),

      setConnectionStatus: (connectionStatus) => set({ connectionStatus }),

      setOfflineStatus: (isOffline) => set({ isOffline }),

      clearSyncError: () => set({ syncError: null }),

      loadMoreJobs: () =>
        set((state) => ({
          visibleCount: Math.min(state.visibleCount + 24, state.jobs.length + 24),
        })),

      enqueueLiveJob: (job) =>
        set((state) => {
          const existsInFeed = state.jobs.some((existing) => existing.id === job.id);
          const existsInPending = state.pendingLiveJobs.some((existing) => existing.id === job.id);
          if (existsInFeed || existsInPending) {
            return state;
          }
          return {
            pendingLiveJobs: [job, ...state.pendingLiveJobs],
          };
        }),

      flushPendingLiveJobs: () =>
        set((state) => {
          if (state.pendingLiveJobs.length === 0) return state;
          const existingIds = new Set(state.jobs.map((j) => j.id));
          const uniqueIncoming = state.pendingLiveJobs.filter((j) => !existingIds.has(j.id));
          const updatedJobs = [...uniqueIncoming, ...state.jobs];
          void cacheJobs(updatedJobs);
          return {
            jobs: updatedJobs,
            pendingLiveJobs: [],
            visibleCount: state.visibleCount + uniqueIncoming.length,
          };
        }),

      toggleSaveJob: async (job) => {
        const state = get();
        if (state.inFlightSaveIds[job.id]) {
          return;
        }

        const wasSaved = state.savedJobIds.includes(job.id);
        const nextSaved = !wasSaved;

        const prevSavedIds = state.savedJobIds;
        const prevSavedMap = state.savedJobsById;

        const nextSavedIds = nextSaved
          ? [job.id, ...prevSavedIds]
          : prevSavedIds.filter((id) => id !== job.id);
        const nextSavedMap = { ...prevSavedMap };
        if (nextSaved) {
          nextSavedMap[job.id] = job;
        } else {
          delete nextSavedMap[job.id];
        }

        set({
          savedJobIds: nextSavedIds,
          savedJobsById: nextSavedMap,
          inFlightSaveIds: { ...state.inFlightSaveIds, [job.id]: true },
          syncError: null,
        });

        try {
          if (nextSaved) {
            await saveJobRecord(job);
          } else {
            await removeSavedJobRecord(job.id);
          }

          if (state.isOffline || (typeof navigator !== 'undefined' && !navigator.onLine)) {
            const pendingAction: PendingAction = {
              id: `${job.id}-${Date.now()}`,
              type: nextSaved ? 'SAVE_JOB' : 'UNSAVE_JOB',
              jobId: job.id,
              job: nextSaved ? job : undefined,
              createdAt: new Date().toISOString(),
              retryCount: 0,
            };
            await queuePendingAction(pendingAction);
            const pending = await getPendingActions();
            set({ pendingSyncCount: pending.length });
            return;
          }

          await syncSaveJobToServer(job.id, nextSaved);
        } catch (error) {
          // Roll back optimistic state on sync failure
          set({
            savedJobIds: prevSavedIds,
            savedJobsById: prevSavedMap,
            syncError: `Failed to ${nextSaved ? 'save' : 'remove'} "${job.title}". Changes were rolled back.`,
          });

          try {
            if (wasSaved) {
              await saveJobRecord(job);
            } else {
              await removeSavedJobRecord(job.id);
            }
          } catch (rollbackError) {
            console.error('[Store] IndexedDB rollback error:', rollbackError);
          }
          console.error('[Store] Save sync error:', error);
        } finally {
          set((curr) => {
            const nextInFlight = { ...curr.inFlightSaveIds };
            delete nextInFlight[job.id];
            return { inFlightSaveIds: nextInFlight };
          });
        }
      },

      syncPendingActions: async () => {
        if (isSyncingQueue) return;
        if (typeof navigator !== 'undefined' && !navigator.onLine) return;

        isSyncingQueue = true;
        try {
          const actions = await getPendingActions();
          if (actions.length === 0) {
            set({ pendingSyncCount: 0 });
            return;
          }

          const processedJobIds = new Set<string>();
          for (const action of actions) {
            if (processedJobIds.has(action.jobId)) {
              await removePendingAction(action.id);
              continue;
            }
            processedJobIds.add(action.jobId);

            try {
              await syncSaveJobToServer(action.jobId, action.type === 'SAVE_JOB');
              await removePendingAction(action.id);
            } catch (error) {
              console.error('[Store] Failed to replay pending action:', action, error);
              set({
                syncError:
                  'Some offline changes could not be synchronized. They will retry automatically.',
              });
            }
          }

          const remaining = await getPendingActions();
          set({ pendingSyncCount: remaining.length });
        } finally {
          isSyncingQueue = false;
        }
      },
    }),
    {
      name: 'firsthire-preferences',
      partialize: (state) => ({
        filters: state.filters,
        sortBy: state.sortBy,
      }),
    },
  ),
);
