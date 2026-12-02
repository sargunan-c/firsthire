import { Search, SlidersHorizontal, X } from 'lucide-react';
import { ConnectionStatusBadge } from '@/components/common/ConnectionStatusBadge';
import { useJobsStore } from '@/stores/useJobsStore';

interface TopNavProps {
  onToggleMobileFilters?: () => void;
  activeFilterCount?: number;
  showFilterButton?: boolean;
}

export function TopNav({
  onToggleMobileFilters,
  activeFilterCount = 0,
  showFilterButton = true,
}: TopNavProps) {
  const searchQuery = useJobsStore((s) => s.searchQuery);
  const setSearchQuery = useJobsStore((s) => s.setSearchQuery);
  const connectionStatus = useJobsStore((s) => s.connectionStatus);
  const isOffline = useJobsStore((s) => s.isOffline);

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-6">
      <div className="flex items-center gap-2 lg:hidden">
        <div
          className="flex h-8 w-8 items-center justify-center rounded-lg bg-navy-900 text-xs font-bold text-white"
          aria-hidden="true"
        >
          FH
        </div>
        <span className="text-sm font-bold text-navy-900">FirstHire</span>
      </div>

      <div className="relative flex-1 max-w-xl">
        <label htmlFor="job-search-input" className="sr-only">
          Search jobs by title, company, or skill
        </label>
        <Search
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
          aria-hidden="true"
        />
        <input
          id="job-search-input"
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search title, company, or skill (e.g. React, TypeScript)..."
          className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-9 text-sm text-navy-900 placeholder:text-slate-400 focus:border-brand-500 focus:bg-white focus:outline-none"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            aria-label="Clear search query"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:bg-slate-200 hover:text-slate-700"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        )}
      </div>

      <div className="flex items-center gap-2.5">
        {showFilterButton && onToggleMobileFilters && (
          <button
            type="button"
            onClick={onToggleMobileFilters}
            aria-label="Toggle job filters"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-navy-900 hover:bg-slate-50 xl:hidden"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Filters</span>
            {activeFilterCount > 0 && (
              <span className="rounded-full bg-brand-600 px-1.5 py-0.2 text-[10px] font-semibold text-white">
                {activeFilterCount}
              </span>
            )}
          </button>
        )}

        <ConnectionStatusBadge status={connectionStatus} isOffline={isOffline} />

        <div
          className="hidden items-center gap-2 border-l border-slate-200 pl-3 sm:flex"
          aria-label="Candidate profile"
        >
          <div
            className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-100 text-xs font-semibold text-brand-700"
            aria-hidden="true"
          >
            CA
          </div>
          <div className="hidden text-left md:block">
            <p className="text-xs font-semibold text-navy-900">Candidate</p>
            <p className="text-[11px] text-slate-500">Open to roles</p>
          </div>
        </div>
      </div>
    </header>
  );
}
