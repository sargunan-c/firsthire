import { lazy, Suspense, useCallback, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark } from 'lucide-react';
import { JobCard } from '@/components/jobs/JobCard';
import { TopNav } from '@/components/layout/TopNav';
import { useJobsStore } from '@/stores/useJobsStore';
import type { Job } from '@/types/job';

const JobDetailModal = lazy(() => import('@/components/jobs/JobDetailModal'));

export default function SavedJobsPage() {
  const savedJobIds = useJobsStore((s) => s.savedJobIds);
  const savedJobsById = useJobsStore((s) => s.savedJobsById);
  const searchQuery = useJobsStore((s) => s.searchQuery);
  const inFlightSaveIds = useJobsStore((s) => s.inFlightSaveIds);
  const toggleSaveJob = useJobsStore((s) => s.toggleSaveJob);

  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [modalTriggerEl, setModalTriggerEl] = useState<HTMLElement | null>(null);

  const savedJobs = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return savedJobIds
      .map((id) => savedJobsById[id])
      .filter((job): job is Job => Boolean(job))
      .filter((job) => {
        if (!query) return true;
        return (
          job.title.toLowerCase().includes(query) ||
          job.company.toLowerCase().includes(query) ||
          job.skills.some((s) => s.toLowerCase().includes(query))
        );
      });
  }, [savedJobIds, savedJobsById, searchQuery]);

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
      <TopNav showFilterButton={false} />

      <main id="main-content" className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 pb-20 sm:px-6 lg:pb-6">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h1 className="text-xl font-bold tracking-tight text-navy-900 sm:text-2xl">
              Saved jobs
            </h1>
            <p className="mt-0.5 text-sm text-slate-600">
              Your bookmarked opportunities, cached locally for offline access.
            </p>
          </div>
          <span className="text-xs font-medium text-slate-500">
            {savedJobs.length} saved {savedJobs.length === 1 ? 'role' : 'roles'}
          </span>
        </div>

        {savedJobs.length === 0 ? (
          <div
            data-testid="empty-saved-state"
            className="rounded-xl border border-slate-200 bg-white p-10 text-center shadow-card"
          >
            <Bookmark className="mx-auto h-9 w-9 text-slate-400" aria-hidden="true" />
            <h2 className="mt-3 text-base font-semibold text-navy-900">No saved jobs yet</h2>
            <p className="mt-1 text-sm text-slate-600">
              Bookmark roles from the discovery feed to review them later, even offline.
            </p>
            <Link
              to="/"
              className="mt-4 inline-flex items-center rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700"
            >
              Browse opportunities
            </Link>
          </div>
        ) : (
          <div className="space-y-3.5" data-testid="saved-jobs-list">
            {savedJobs.map((job) => (
              <JobCard
                key={job.id}
                job={job}
                isSaved
                isSaving={Boolean(inFlightSaveIds[job.id])}
                onToggleSave={handleToggleSave}
                onSelectJob={handleSelectJob}
              />
            ))}
          </div>
        )}
      </main>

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
            isSaved={savedJobIds.includes(selectedJob.id)}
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
