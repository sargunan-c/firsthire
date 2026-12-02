import { RotateCcw } from 'lucide-react';
import { useJobsStore } from '@/stores/useJobsStore';
import type { SortOption } from '@/types/filters';
import type { EmploymentType, ExperienceLevel, WorkplaceType } from '@/types/job';
import { countActiveFilters } from '@/utils/filterJobs';

const EXPERIENCE_LEVELS: ExperienceLevel[] = ['Entry', 'Mid', 'Senior', 'Staff', 'Lead'];
const EMPLOYMENT_TYPES: EmploymentType[] = ['Full-time', 'Part-time', 'Contract', 'Internship'];
const WORKPLACE_TYPES: WorkplaceType[] = ['Remote', 'Hybrid', 'Onsite'];

const SALARY_OPTIONS = [
  { label: 'Any salary', value: '' },
  { label: '$100k+', value: '100000' },
  { label: '$130k+', value: '130000' },
  { label: '$160k+', value: '160000' },
  { label: '$190k+', value: '190000' },
];

interface FilterPanelProps {
  locations: string[];
}

export function FilterPanel({ locations }: FilterPanelProps) {
  const filters = useJobsStore((s) => s.filters);
  const sortBy = useJobsStore((s) => s.sortBy);
  const searchQuery = useJobsStore((s) => s.searchQuery);
  const setLocationFilter = useJobsStore((s) => s.setLocationFilter);
  const toggleExperienceFilter = useJobsStore((s) => s.toggleExperienceFilter);
  const toggleEmploymentFilter = useJobsStore((s) => s.toggleEmploymentFilter);
  const toggleWorkplaceFilter = useJobsStore((s) => s.toggleWorkplaceFilter);
  const setSalaryMinFilter = useJobsStore((s) => s.setSalaryMinFilter);
  const setSortBy = useJobsStore((s) => s.setSortBy);
  const clearFilters = useJobsStore((s) => s.clearFilters);

  const activeCount = countActiveFilters(filters) + (searchQuery.trim() ? 1 : 0);

  return (
    <section aria-label="Job filters" className="space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-navy-900">Filters &amp; Sort</h2>
        {activeCount > 0 && (
          <button
            type="button"
            onClick={clearFilters}
            data-testid="clear-filters-btn"
            className="inline-flex items-center gap-1 text-xs font-medium text-brand-600 hover:text-brand-700"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
            <span>Clear all ({activeCount})</span>
          </button>
        )}
      </div>

      <div>
        <label htmlFor="sort-select" className="block text-xs font-semibold text-slate-700">
          Sort by
        </label>
        <select
          id="sort-select"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as SortOption)}
          className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-navy-900 focus:border-brand-500 focus:outline-none"
        >
          <option value="newest">Newest first</option>
          <option value="salary_desc">Highest salary</option>
          <option value="salary_asc">Lowest salary</option>
        </select>
      </div>

      <div>
        <label htmlFor="location-select" className="block text-xs font-semibold text-slate-700">
          Location
        </label>
        <select
          id="location-select"
          value={filters.location}
          onChange={(e) => setLocationFilter(e.target.value)}
          className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-navy-900 focus:border-brand-500 focus:outline-none"
        >
          <option value="">All locations</option>
          {locations.map((loc) => (
            <option key={loc} value={loc}>
              {loc}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="salary-select" className="block text-xs font-semibold text-slate-700">
          Minimum salary
        </label>
        <select
          id="salary-select"
          value={filters.salaryMin ?? ''}
          onChange={(e) => setSalaryMinFilter(e.target.value ? Number(e.target.value) : null)}
          className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-navy-900 focus:border-brand-500 focus:outline-none"
        >
          {SALARY_OPTIONS.map((opt) => (
            <option key={opt.label} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      <fieldset>
        <legend className="text-xs font-semibold text-slate-700">Workplace type</legend>
        <div className="mt-2 space-y-2">
          {WORKPLACE_TYPES.map((type) => {
            const checked = filters.workplaceTypes.includes(type);
            return (
              <label key={type} className="flex cursor-pointer items-center gap-2.5 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleWorkplaceFilter(type)}
                  className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
                />
                <span>{type}</span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <fieldset>
        <legend className="text-xs font-semibold text-slate-700">Experience level</legend>
        <div className="mt-2 space-y-2">
          {EXPERIENCE_LEVELS.map((level) => {
            const checked = filters.experienceLevels.includes(level);
            return (
              <label key={level} className="flex cursor-pointer items-center gap-2.5 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleExperienceFilter(level)}
                  className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
                />
                <span>{level}</span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <fieldset>
        <legend className="text-xs font-semibold text-slate-700">Employment type</legend>
        <div className="mt-2 space-y-2">
          {EMPLOYMENT_TYPES.map((type) => {
            const checked = filters.employmentTypes.includes(type);
            return (
              <label key={type} className="flex cursor-pointer items-center gap-2.5 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleEmploymentFilter(type)}
                  className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
                />
                <span>{type}</span>
              </label>
            );
          })}
        </div>
      </fieldset>
    </section>
  );
}
