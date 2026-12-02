import { useEffect, useRef, useState } from 'react';
import {
  Bookmark,
  Briefcase,
  CheckCircle2,
  Clock,
  Info,
  MapPin,
  X,
} from 'lucide-react';
import type { Job } from '@/types/job';
import { formatRelativeTime, formatSalaryRange } from '@/utils/formatters';

interface JobDetailModalProps {
  job: Job;
  isSaved: boolean;
  isSaving: boolean;
  triggerElement: HTMLElement | null;
  onToggleSave: (job: Job) => void;
  onClose: () => void;
}

export default function JobDetailModal({
  job,
  isSaved,
  isSaving,
  triggerElement,
  onToggleSave,
  onClose,
}: JobDetailModalProps) {
  const modalRef = useRef<HTMLDivElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const [demoApplied, setDemoApplied] = useState(false);

  useEffect(() => {
    setDemoApplied(false);
  }, [job.id]);

  // Focus management: focus close button on open, trap focus inside modal, restore on close
  useEffect(() => {
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key === 'Tab' && modalRef.current) {
        const focusable = modalRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        );
        if (focusable.length === 0) return;

        const first = focusable[0]!;
        const last = focusable[focusable.length - 1]!;

        if (event.shiftKey) {
          if (document.activeElement === first || !modalRef.current.contains(document.activeElement)) {
            event.preventDefault();
            last.focus();
          }
        } else if (document.activeElement === last || !modalRef.current.contains(document.activeElement)) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      triggerElement?.focus();
    };
  }, [onClose, triggerElement]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button
        type="button"
        aria-label="Close job details backdrop"
        onClick={onClose}
        tabIndex={-1}
        className="fixed inset-0 bg-navy-950/50 backdrop-blur-[1px]"
      />
      <div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="job-detail-title"
        data-testid="job-detail-modal"
        className="relative z-10 flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-6 py-5">
          <div className="flex items-start gap-4">
            <div
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-base font-bold text-white"
              style={{ backgroundColor: job.companyColor }}
              aria-hidden="true"
            >
              {job.companyInitials}
            </div>
            <div>
              <h2 id="job-detail-title" className="text-xl font-bold text-navy-900">
                {job.title}
              </h2>
              <p className="mt-0.5 text-sm font-medium text-slate-600">
                {job.company} · {job.workplaceType}
              </p>
            </div>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close job details"
            data-testid="close-job-modal"
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-navy-900"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
          <div className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-2">
            <div className="text-sm">
              <span className="block text-xs font-medium text-slate-500">Compensation</span>
              <span className="mt-0.5 block font-semibold text-navy-900">
                {formatSalaryRange(job.salaryMin, job.salaryMax, job.currency)} / yr
              </span>
            </div>
            <div className="text-sm">
              <span className="block text-xs font-medium text-slate-500">Location</span>
              <span className="mt-0.5 inline-flex items-center gap-1 font-medium text-navy-900">
                <MapPin className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                {job.location}
              </span>
            </div>
            <div className="text-sm">
              <span className="block text-xs font-medium text-slate-500">Experience &amp; Type</span>
              <span className="mt-0.5 inline-flex items-center gap-1 font-medium text-navy-900">
                <Briefcase className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                {job.employmentType} · {job.experienceLevel} ({job.experienceYears})
              </span>
            </div>
            <div className="text-sm">
              <span className="block text-xs font-medium text-slate-500">Posted</span>
              <span className="mt-0.5 inline-flex items-center gap-1 font-medium text-navy-900">
                <Clock className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                {formatRelativeTime(job.postedAt)}
              </span>
            </div>
          </div>

          <section aria-labelledby="job-desc-heading">
            <h3 id="job-desc-heading" className="text-sm font-semibold text-navy-900">
              About the role
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-700">{job.description}</p>
          </section>

          <section aria-labelledby="job-resp-heading">
            <h3 id="job-resp-heading" className="text-sm font-semibold text-navy-900">
              Responsibilities
            </h3>
            <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm text-slate-700">
              {job.responsibilities.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="job-req-heading">
            <h3 id="job-req-heading" className="text-sm font-semibold text-navy-900">
              Requirements
            </h3>
            <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm text-slate-700">
              {job.requirements.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="job-skills-heading">
            <h3 id="job-skills-heading" className="text-sm font-semibold text-navy-900">
              Required skills
            </h3>
            <div className="mt-2 flex flex-wrap gap-2">
              {job.skills.map((skill) => (
                <span
                  key={skill}
                  className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-navy-900"
                >
                  {skill}
                </span>
              ))}
            </div>
          </section>

          {demoApplied && (
            <div
              role="status"
              data-testid="demo-apply-confirmation"
              className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900"
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
              <div>
                <p className="font-semibold">Demo application recorded</p>
                <p className="mt-0.5 text-xs text-emerald-800">
                  This is a simulated demo application flow for FirstHire. No personal data was
                  transmitted to an external employer.
                </p>
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-slate-50 px-6 py-4">
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <Info className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Demo application flow</span>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => onToggleSave(job)}
              disabled={isSaving}
              aria-pressed={isSaved}
              data-testid="modal-save-job"
              className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-semibold transition-colors ${
                isSaved
                  ? 'border-brand-200 bg-brand-50 text-brand-700 hover:bg-brand-100'
                  : 'border-slate-300 bg-white text-navy-900 hover:bg-slate-100'
              }`}
            >
              <Bookmark
                className={`h-4 w-4 ${isSaved ? 'fill-brand-600 text-brand-600' : ''}`}
                aria-hidden="true"
              />
              <span>{isSaved ? 'Saved' : 'Save job'}</span>
            </button>

            <button
              type="button"
              onClick={() => setDemoApplied(true)}
              disabled={demoApplied}
              data-testid="modal-apply-demo"
              className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-brand-700 disabled:bg-emerald-600"
            >
              {demoApplied ? 'Applied (Demo)' : 'Apply now (Demo)'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
