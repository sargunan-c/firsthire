import type { JobFilters, SortOption } from '@/types/filters';
import type { Job } from '@/types/job';

export function filterAndSortJobs(
  jobs: Job[],
  searchQuery: string,
  filters: JobFilters,
  sortBy: SortOption,
): Job[] {
  const query = searchQuery.trim().toLowerCase();

  const filtered = jobs.filter((job) => {
    if (query) {
      const matchesTitle = job.title.toLowerCase().includes(query);
      const matchesCompany = job.company.toLowerCase().includes(query);
      const matchesSkills = job.skills.some((skill) => skill.toLowerCase().includes(query));
      if (!matchesTitle && !matchesCompany && !matchesSkills) {
        return false;
      }
    }

    if (filters.location && job.location !== filters.location) {
      return false;
    }

    if (
      filters.experienceLevels.length > 0 &&
      !filters.experienceLevels.includes(job.experienceLevel)
    ) {
      return false;
    }

    if (
      filters.employmentTypes.length > 0 &&
      !filters.employmentTypes.includes(job.employmentType)
    ) {
      return false;
    }

    if (
      filters.workplaceTypes.length > 0 &&
      !filters.workplaceTypes.includes(job.workplaceType)
    ) {
      return false;
    }

    if (filters.salaryMin !== null && job.salaryMax < filters.salaryMin) {
      return false;
    }

    return true;
  });

  const sorted = [...filtered];
  if (sortBy === 'newest') {
    sorted.sort((a, b) => new Date(b.postedAt).getTime() - new Date(a.postedAt).getTime());
  } else if (sortBy === 'salary_desc') {
    sorted.sort((a, b) => b.salaryMax - a.salaryMax || b.salaryMin - a.salaryMin);
  } else if (sortBy === 'salary_asc') {
    sorted.sort((a, b) => a.salaryMin - b.salaryMin || a.salaryMax - b.salaryMax);
  }

  return sorted;
}

export function countActiveFilters(filters: JobFilters): number {
  let count = 0;
  if (filters.location) count += 1;
  count += filters.experienceLevels.length;
  count += filters.employmentTypes.length;
  count += filters.workplaceTypes.length;
  if (filters.salaryMin !== null) count += 1;
  return count;
}
