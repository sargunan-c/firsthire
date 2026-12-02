import type { EmploymentType, ExperienceLevel, WorkplaceType } from './job';

export type SortOption = 'newest' | 'salary_desc' | 'salary_asc';

export interface JobFilters {
  location: string;
  experienceLevels: ExperienceLevel[];
  employmentTypes: EmploymentType[];
  workplaceTypes: WorkplaceType[];
  salaryMin: number | null;
}

export const DEFAULT_FILTERS: JobFilters = {
  location: '',
  experienceLevels: [],
  employmentTypes: [],
  workplaceTypes: [],
  salaryMin: null,
};
