import { memo } from 'react';
import { Bookmark, Briefcase, Clock, MapPin, ArrowUpRight } from 'lucide-react';
import type { Job } from '@/types/job';
import { formatRelativeTime, formatSalaryRange } from '@/utils/formatters';

interface JobCardProps {
  job: Job;
  isSaved: boolean;
  isSaving?: boolean;
  onToggleSave: (job: Job) => void;
  onSelectJob: (job: Job, triggerEl: HTMLButtonElement) => void;
}

export const JobCard = memo(function JobCard({
  job,
  isSaved,
  isSaving = false,
  onToggleSave,
  onSelectJob,
}: JobCardProps) {
  const headingId = `job-title-${job.id}`;

  return (
    <article
      aria-labelledby={headingId}
      data-testid={`job-card-${job.id}`}
      className="group rounded-xl border border-slate-200 bg-white p-5 shadow-card transition-shadow hover:border-slate-300 hover:shadow-card-hover"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex min-w-0 items-start gap-3.5">
          <div
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-sm font-bold text-white"
            style={{ backgroundColor: job.companyColor }}
            aria-hidden="true"
          >
            {job.companyInitials}
          </div>

          <div className="min-w-0">
            <h3
              id={headingId}
              className="truncate text-base font-semibold text-navy-900 group-hover:text-brand-700"
            >
              {job.title}
            </h3>
            <p className="mt-0.5 text-sm font-medium text-slate-600">{job.company}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onToggleSave(job)}
          disabled={isSaving}
          aria-pressed={isSaved}
          aria-label={isSaved ? `Unsave ${job.title} at ${job.company}` : `Save ${job.title} at ${job.company}`}
          data-testid={`save-job-${job.id}`}
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
            isSaved
              ? 'border-brand-200 bg-brand-50 text-brand-700 hover:bg-brand-100'
              : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
          } disabled:opacity-60`}
        >
          <Bookmark
            className={`h-3.5 w-3.5 ${isSaved ? 'fill-brand-600 text-brand-600' : ''}`}
            aria-hidden="true"
          />
          <span>{isSaved ? 'Saved' : 'Save'}</span>
        </button>
      </div>

      <div className="mt-3.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-600">
        <span className="inline-flex items-center gap-1 font-semibold text-navy-900">
          {formatSalaryRange(job.salaryMin, job.salaryMax, job.currency)}
        </span>
        <span className="inline-flex items-center gap-1">
          <MapPin className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
          {job.location}
        </span>
        <span className="inline-flex items-center gap-1">
          <Briefcase className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
          {job.employmentType} · {job.experienceLevel} ({job.experienceYears})
        </span>
        <span className="inline-flex items-center gap-1">
          <Clock className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
          {formatRelativeTime(job.postedAt)}
        </span>
      </div>

      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
            {job.workplaceType}
          </span>
          {job.skills.slice(0, 4).map((skill) => (
            <span
              key={skill}
              className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs font-medium text-slate-600"
            >
              {skill}
            </span>
          ))}
        </div>

        <button
          type="button"
          onClick={(e) => onSelectJob(job, e.currentTarget)}
          data-testid={`view-job-${job.id}`}
          className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:text-brand-700"
        >
          <span>View details</span>
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </article>
  );
});
