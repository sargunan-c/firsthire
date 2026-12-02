import { ArrowUp } from 'lucide-react';

interface LiveUpdatePillProps {
  count: number;
  onLoadNewJobs: () => void;
}

export function LiveUpdatePill({ count, onLoadNewJobs }: LiveUpdatePillProps) {
  const label = count === 1 ? '1 new job' : `${count} new jobs`;

  return (
    <div className="pointer-events-none sticky top-3 z-20 flex justify-center">
      <div aria-live="polite" className="sr-only">
        {count > 0 ? `${label} available in the live feed.` : ''}
      </div>
      {count > 0 && (
        <button
          type="button"
          onClick={onLoadNewJobs}
          data-testid="live-update-pill"
          className="pointer-events-auto inline-flex items-center gap-2 rounded-full bg-brand-600 px-4 py-2 text-xs font-semibold text-white shadow-md transition hover:bg-brand-700 focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2"
        >
          <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{label}</span>
        </button>
      )}
    </div>
  );
}
