import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Key } from './Key';

describe('Key', () => {
  it('is a button named after its label', () => {
    render(<Key label="7" ariaLabel="7" variant="digit" onPress={vi.fn()} />);
    const key = screen.getByRole('button', { name: '7' });
    expect(key).toHaveAttribute('type', 'button');
    expect(key).toHaveAttribute('data-variant', 'digit');
  });

  it('uses the spoken name for symbol keys', () => {
    render(<Key label="÷" ariaLabel="Divide" variant="operator" onPress={vi.fn()} />);
    expect(screen.getByRole('button', { name: 'Divide' })).toHaveTextContent('÷');
  });

  it('calls onPress when clicked', async () => {
    const onPress = vi.fn();
    render(<Key label="=" ariaLabel="Equals" variant="equals" span="tall" onPress={onPress} />);

    await userEvent.click(screen.getByRole('button', { name: 'Equals' }));

    expect(onPress).toHaveBeenCalledOnce();
  });
});
