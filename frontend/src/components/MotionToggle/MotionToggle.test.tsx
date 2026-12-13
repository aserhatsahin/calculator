import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MotionToggle } from './MotionToggle';

describe('MotionToggle', () => {
  it('offers to pause while the scene moves', () => {
    render(<MotionToggle paused={false} onToggle={vi.fn()} />);
    const button = screen.getByRole('button', { name: 'Pause motion' });
    expect(button).toHaveAttribute('aria-pressed', 'false');
  });

  it('stays named "Pause motion" and reports the paused state', () => {
    render(<MotionToggle paused onToggle={vi.fn()} />);
    const button = screen.getByRole('button', { name: 'Pause motion' });
    expect(button).toHaveAttribute('aria-pressed', 'true');
  });

  it('calls onToggle when clicked', async () => {
    const onToggle = vi.fn();
    render(<MotionToggle paused={false} onToggle={onToggle} />);

    await userEvent.click(screen.getByRole('button', { name: 'Pause motion' }));

    expect(onToggle).toHaveBeenCalledOnce();
  });
});
