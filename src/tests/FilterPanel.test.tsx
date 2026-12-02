import { beforeEach, describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { FilterPanel } from '@/components/filters/FilterPanel';
import { useJobsStore } from '@/stores/useJobsStore';
import { DEFAULT_FILTERS } from '@/types/filters';
import { INITIAL_MOCK_JOBS } from '@/data/mockJobs';
import { filterAndSortJobs } from '@/utils/filterJobs';

describe('FilterPanel and search/filter logic', () => {
  beforeEach(() => {
    useJobsStore.setState({
      searchQuery: '',
      filters: DEFAULT_FILTERS,
      sortBy: 'newest',
    });
  });

  it('updates location, experience, workplace, and clears all filters', async () => {
    const user = userEvent.setup();
    render(<FilterPanel locations={['San Francisco, CA', 'Remote (US)']} />);

    await user.selectOptions(screen.getByLabelText('Location'), 'San Francisco, CA');
    expect(useJobsStore.getState().filters.location).toBe('San Francisco, CA');

    await user.click(screen.getByLabelText('Senior'));
    expect(useJobsStore.getState().filters.experienceLevels).toContain('Senior');

    await user.click(screen.getByLabelText('Remote'));
    expect(useJobsStore.getState().filters.workplaceTypes).toContain('Remote');

    const clearBtn = screen.getByTestId('clear-filters-btn');
    await user.click(clearBtn);

    expect(useJobsStore.getState().filters).toEqual(DEFAULT_FILTERS);
  });

  it('filters and sorts jobs by search query, filters, and salary', () => {
    const result = filterAndSortJobs(
      INITIAL_MOCK_JOBS,
      'TypeScript',
      {
        ...DEFAULT_FILTERS,
        experienceLevels: ['Senior'],
      },
      'salary_desc',
    );

    expect(result.length).toBeGreaterThan(0);
    for (const job of result) {
      expect(job.experienceLevel).toBe('Senior');
      const matchesQuery =
        job.title.toLowerCase().includes('typescript') ||
        job.company.toLowerCase().includes('typescript') ||
        job.skills.some((s) => s.toLowerCase().includes('typescript'));
      expect(matchesQuery).toBe(true);
    }

    for (let i = 1; i < result.length; i++) {
      expect(result[i - 1]!.salaryMax).toBeGreaterThanOrEqual(result[i]!.salaryMax);
    }
  });
});
