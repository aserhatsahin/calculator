import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Keypad } from './Keypad';
import { KEYPAD_LAYOUT } from './keypadLayout';

describe('Keypad', () => {
  it('shows every key of the layout', () => {
    render(<Keypad onPress={vi.fn()} />);
    expect(screen.getAllByRole('button')).toHaveLength(KEYPAD_LAYOUT.length);
  });

  it('reports the action of the pressed key', async () => {
    const onPress = vi.fn();
    render(<Keypad onPress={onPress} />);

    await userEvent.click(screen.getByRole('button', { name: '7' }));
    await userEvent.click(screen.getByRole('button', { name: 'Divide' }));
    await userEvent.click(screen.getByRole('button', { name: 'Square root' }));

    expect(onPress.mock.calls).toEqual([
      [{ type: 'digit', digit: '7' }],
      [{ type: 'operator', operator: 'divide' }],
      [{ type: 'squareRoot' }],
    ]);
  });
});
