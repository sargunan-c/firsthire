import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { LiveUpdatePill } from '@/components/common/LiveUpdatePill';

describe('LiveUpdatePill', () => {
  it('hides the button when count is 0 and displays singular/plural labels', async () => {
    const user = userEvent.setup();
    const onLoadNewJobs = vi.fn();

    const { rerender } = render(<LiveUpdatePill count={0} onLoadNewJobs={onLoadNewJobs} />);
    expect(screen.queryByTestId('live-update-pill')).not.toBeInTheDocument();

    rerender(<LiveUpdatePill count={1} onLoadNewJobs={onLoadNewJobs} />);
    expect(screen.getByTestId('live-update-pill')).toHaveTextContent('1 new job');

    rerender(<LiveUpdatePill count={3} onLoadNewJobs={onLoadNewJobs} />);
    const pill = screen.getByTestId('live-update-pill');
    expect(pill).toHaveTextContent('3 new jobs');

    await user.click(pill);
    expect(onLoadNewJobs).toHaveBeenCalledTimes(1);
  });
});
