import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { JobCard } from '@/components/jobs/JobCard';
import { INITIAL_MOCK_JOBS } from '@/data/mockJobs';

const sampleJob = INITIAL_MOCK_JOBS[0]!;

describe('JobCard', () => {
  it('renders job title, company, salary, location, and skills', () => {
    render(
      <JobCard
        job={sampleJob}
        isSaved={false}
        onToggleSave={vi.fn()}
        onSelectJob={vi.fn()}
      />,
    );

    expect(screen.getByRole('article')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: sampleJob.title })).toBeInTheDocument();
    expect(screen.getByText(sampleJob.company)).toBeInTheDocument();
    expect(screen.getByText(sampleJob.location)).toBeInTheDocument();
    expect(screen.getByText(sampleJob.workplaceType)).toBeInTheDocument();
    expect(screen.getByText(sampleJob.skills[0]!)).toBeInTheDocument();
  });

  it('reflects saved and unsaved states and triggers callbacks', async () => {
    const user = userEvent.setup();
    const onToggleSave = vi.fn();
    const onSelectJob = vi.fn();

    const { rerender } = render(
      <JobCard
        job={sampleJob}
        isSaved={false}
        onToggleSave={onToggleSave}
        onSelectJob={onSelectJob}
      />,
    );

    const saveBtn = screen.getByTestId(`save-job-${sampleJob.id}`);
    expect(saveBtn).toHaveAttribute('aria-pressed', 'false');
    expect(saveBtn).toHaveTextContent('Save');

    await user.click(saveBtn);
    expect(onToggleSave).toHaveBeenCalledWith(sampleJob);

    rerender(
      <JobCard
        job={sampleJob}
        isSaved
        onToggleSave={onToggleSave}
        onSelectJob={onSelectJob}
      />,
    );

    expect(saveBtn).toHaveAttribute('aria-pressed', 'true');
    expect(saveBtn).toHaveTextContent('Saved');

    await user.click(screen.getByTestId(`view-job-${sampleJob.id}`));
    expect(onSelectJob).toHaveBeenCalledTimes(1);
  });
});
