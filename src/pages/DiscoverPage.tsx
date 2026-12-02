import { lazy, Suspense, useCallback, useMemo, useState } from 'react';
import { Briefcase, SearchX, X } from 'lucide-react';
import { LiveUpdatePill } from '@/components/common/LiveUpdatePill';
import { FilterPanel } from '@/components/filters/FilterPanel';
import { VirtualizedJobList } from '@/components/jobs/VirtualizedJobList';
import { TopNav } from '@/components/layout/TopNav';
import { useJobsStore } from '@/stores/useJobsStore';
import type { Job } from '@/types/job';
import { countActiveFilters, filterAndSortJobs } from '@/utils/filterJobs';

const JobDetailModal = lazy(() => import('@/components/jobs/JobDetailModal'));

export default function DiscoverPage() {
  const jobs = useJobsStore((s) => s.jobs);
  const pendingLiveJobs = useJobsStore((s) => s.pendingLiveJobs);
  const searchQuery = useJobsStore((s) => s.searchQuery);
  const filters = useJobsStore((s) => s.filters);
  const sortBy = useJobsStore((s) => s.sortBy);
  const savedJobIds = useJobsStore((s) => s.savedJobIds);
  const inFlightSaveIds = useJobsStore((s) => s.inFlightSaveIds);
  const isLoading = useJobsStore((s) => s.isLoading);
  const feedError = useJobsStore((s) => s.feedError);
  const visibleCount = useJobsStore((s) => s.visibleCount);

  const flushPendingLiveJobs = useJobsStore((s) => s.flushPendingLiveJobs);
  const toggleSaveJob = useJobsStore((s) => s.toggleSaveJob);
  const loadMoreJobs = useJobsStore((s) => s.loadMoreJobs);
  const clearFilters = useJobsStore((s) => s.clearFilters);
  const initializeApp = useJobsStore((s) => s.initializeApp);

  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [modalTriggerEl, setModalTriggerEl] = useState<HTMLElement | null>(null);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const savedJobIdsSet = useMemo(() => new Set(savedJobIds), [savedJobIds]);

  const locations = useMemo(() => {
    const unique = new Set(jobs.map((job) => job.location));
    return Array.from(unique).sort();
  }, [jobs]);

  const filteredJobs = useMemo(
    () => filterAndSortJobs(jobs, searchQuery, filters, sortBy),
    [jobs, searchQuery, filters, sortBy],
  );

  const visibleJobs = useMemo(
    () => filteredJobs.slice(0, visibleCount),
    [filteredJobs, visibleCount],
  );

  const activeFilterCount = countActiveFilters(filters);

  const handleSelectJob = useCallback((job: Job, triggerEl: HTMLButtonElement) => {
    setModalTriggerEl(triggerEl);
    setSelectedJob(job);
  }, []);

  const handleCloseModal = useCallback(() => {
    setSelectedJob(null);
  }, []);

  const handleToggleSave = useCallback(
    (job: Job) => {
      void toggleSaveJob(job);
    },
    [toggleSaveJob],
  );

  return (
    <div className="flex min-h-screen flex-1 flex-col">
      <TopNav
        onToggleMobileFilters={() => setMobileFiltersOpen((prev) => !prev)}
        activeFilterCount={activeFilterCount}
        showFilterButton
      />

      <div className="mx-auto flex w-full max-w-7xl flex-1 gap-6 px-4 py-6 pb-20 sm:px-6 lg:pb-6">
        <main id="main-content" className="min-w-0 flex-1">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
            <div>
              <h1 className="text-xl font-bold tracking-tight text-navy-900 sm:text-2xl">
                Discover opportunities
              </h1>
              <p className="mt-0.5 text-sm text-slate-600">
                Move your career forward with real-time verified engineering roles.
              </p>
            </div>
            <p className="text-xs font-medium text-slate-500" data-testid="results-count">
              Showing {visibleJobs.length} of {filteredJobs.length} matching{' '}
              {filteredJobs.length === 1 ? 'role' : 'roles'}
            </p>
          </div>

          <LiveUpdatePill count={pendingLiveJobs.length} onLoadNewJobs={flushPendingLiveJobs} />

          {isLoading && jobs.length === 0 ? (
            <div className="space-y-3.5" aria-label="Loading jobs">
              {Array.from({ length: 5 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-40 animate-pulse rounded-xl border border-slate-200 bg-white p-5"
                >
                  <div className="flex items-center gap-3">
                    <div className="h-11 w-11 rounded-lg bg-slate-200" />
                    <div className="space-y-2">
                      <div className="h-4 w-48 rounded bg-slate-200" />
                      <div className="h-3 w-32 rounded bg-slate-100" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : feedError ? (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-white p-8 text-center shadow-card"
            >
              <Briefcase className="mx-auto h-8 w-8 text-red-500" aria-hidden="true" />
              <h2 className="mt-3 text-base font-semibold text-navy-900">
                Unable to load opportunities
              </h2>
              <p className="mt-1 text-sm text-slate-600">{feedError}</p>
              <button
                type="button"
                onClick={() => void initializeApp()}
                className="mt-4 rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700"
              >
                Retry
              </button>
            </div>
          ) : filteredJobs.length === 0 ? (
            <div
              data-testid="empty-jobs-state"
              className="rounded-xl border border-slate-200 bg-white p-10 text-center shadow-card"
            >
              <SearchX className="mx-auto h-9 w-9 text-slate-400" aria-hidden="true" />
              <h2 className="mt-3 text-base font-semibold text-navy-900">
                No matching roles found
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Try broadening your search query or clearing active filters.
              </p>
              <button
                type="button"
                onClick={clearFilters}
                className="mt-4 rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700"
              >
                Reset all filters
              </button>
            </div>
          ) : (
            <VirtualizedJobList
              jobs={visibleJobs}
              hasMore={visibleJobs.length < filteredJobs.length}
              onLoadMore={loadMoreJobs}
              savedJobIdsSet={savedJobIdsSet}
              inFlightSaveIds={inFlightSaveIds}
              onToggleSave={handleToggleSave}
              onSelectJob={handleSelectJob}
            />
          )}
        </main>

        <aside
          aria-label="Desktop job filters"
          className="hidden w-72 shrink-0 xl:block"
        >
          <div className="sticky top-22 rounded-xl border border-slate-200 bg-white p-5 shadow-card">
            <FilterPanel locations={locations} />
          </div>
        </aside>
      </div>

      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-40 flex justify-end xl:hidden">
          <button
            type="button"
            aria-label="Close filters backdrop"
            onClick={() => setMobileFiltersOpen(false)}
            tabIndex={-1}
            className="fixed inset-0 bg-navy-950/40"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Mobile job filters"
            className="relative z-10 h-full w-80 max-w-full overflow-y-auto bg-white p-5 shadow-xl"
          >
            <div className="mb-4 flex items-center justify-between border-b border-slate-200 pb-3">
              <span className="text-sm font-bold text-navy-900">Filter Opportunities</span>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Close filters"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-navy-900"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <FilterPanel locations={locations} />
          </div>
        </div>
      )}

      {selectedJob && (
        <Suspense
          fallback={
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/30">
              <div className="rounded-lg bg-white px-5 py-3 text-sm font-medium text-navy-900 shadow-lg">
                Loading job details...
              </div>
            </div>
          }
        >
          <JobDetailModal
            job={selectedJob}
            isSaved={savedJobIdsSet.has(selectedJob.id)}
            isSaving={Boolean(inFlightSaveIds[selectedJob.id])}
            triggerElement={modalTriggerEl}
            onToggleSave={handleToggleSave}
            onClose={handleCloseModal}
          />
        </Suspense>
      )}
    </div>
  );
}
