import { NavLink } from 'react-router-dom';
import { Briefcase, Bookmark, Radio, ShieldCheck } from 'lucide-react';
import { useJobsStore } from '@/stores/useJobsStore';

export function Sidebar() {
  const savedCount = useJobsStore((s) => s.savedJobIds.length);
  const totalJobs = useJobsStore((s) => s.jobs.length);
  const connectionStatus = useJobsStore((s) => s.connectionStatus);
  const isOffline = useJobsStore((s) => s.isOffline);

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
      isActive
        ? 'bg-brand-50 text-brand-700'
        : 'text-slate-600 hover:bg-slate-100 hover:text-navy-900'
    }`;

  return (
    <aside
      aria-label="Primary navigation"
      className="hidden w-64 shrink-0 flex-col border-r border-slate-200 bg-white lg:flex"
    >
      <div className="flex h-16 items-center gap-3 border-b border-slate-200 px-5">
        <div
          className="flex h-9 w-9 items-center justify-center rounded-lg bg-navy-900 text-sm font-bold text-white"
          aria-hidden="true"
        >
          FH
        </div>
        <div>
          <span className="block text-base font-bold tracking-tight text-navy-900">FirstHire</span>
          <span className="block text-[11px] font-medium text-slate-500">
            Real-Time Job Discovery
          </span>
        </div>
      </div>

      <nav className="flex-1 space-y-1 p-4" aria-label="Workspace sections">
        <NavLink to="/" end className={navLinkClass}>
          <span className="flex items-center gap-2.5">
            <Briefcase className="h-4 w-4" aria-hidden="true" />
            <span>Discover Jobs</span>
          </span>
          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600">
            {totalJobs}
          </span>
        </NavLink>

        <NavLink to="/saved" className={navLinkClass}>
          <span className="flex items-center gap-2.5">
            <Bookmark className="h-4 w-4" aria-hidden="true" />
            <span>Saved Jobs</span>
          </span>
          <span
            data-testid="sidebar-saved-count"
            className="rounded-full bg-brand-100 px-2 py-0.5 text-xs font-semibold text-brand-700"
          >
            {savedCount}
          </span>
        </NavLink>
      </nav>

      <div className="border-t border-slate-200 p-4">
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
          <div className="flex items-center gap-2 text-xs font-semibold text-navy-900">
            <Radio
              className={`h-3.5 w-3.5 ${
                !isOffline && connectionStatus === 'connected'
                  ? 'text-emerald-600'
                  : 'text-slate-400'
              }`}
              aria-hidden="true"
            />
            <span>Live Stream</span>
          </div>
          <p className="mt-1 text-xs leading-relaxed text-slate-600">
            {isOffline
              ? 'Offline cache active via IndexedDB.'
              : connectionStatus === 'connected'
                ? 'Receiving real-time role updates.'
                : 'Connecting to job stream...'}
          </p>
          <div className="mt-2.5 flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
            <ShieldCheck className="h-3.5 w-3.5 text-brand-600" aria-hidden="true" />
            <span>Offline-first PWA enabled</span>
          </div>
        </div>
      </div>
    </aside>
  );
}
