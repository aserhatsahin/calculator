import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ThemePicker } from './ThemePicker';

describe('ThemePicker', () => {
  it('shows the three modes with the current one checked', () => {
    render(<ThemePicker mode="night" onChange={vi.fn()} />);

    expect(screen.getByRole('group', { name: 'Scene' })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: 'Night' })).toBeChecked();
    expect(screen.getByRole('radio', { name: 'Auto' })).not.toBeChecked();
    expect(screen.getByRole('radio', { name: 'Day' })).not.toBeChecked();
  });

  it('reports the chosen mode', async () => {
    const onChange = vi.fn();
    render(<ThemePicker mode="auto" onChange={onChange} />);

    await userEvent.click(screen.getByRole('radio', { name: 'Day' }));

    expect(onChange).toHaveBeenCalledWith('day');
  });
});
