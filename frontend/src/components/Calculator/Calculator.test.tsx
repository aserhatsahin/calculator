import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ApiError } from '../../api/apiError';
import type { CalculatorApi } from '../../api/calculatorApi';
import { Calculator } from './Calculator';

function apiAnswering(answer: () => Promise<string>) {
  const calculate = vi.fn<CalculatorApi['calculate']>(answer);
  return { api: { calculate } satisfies CalculatorApi, calculate };
}

async function click(...names: string[]) {
  for (const name of names) {
    await userEvent.click(screen.getByRole('button', { name }));
  }
}

describe('Calculator', () => {
  it('calculates with the keypad', async () => {
    const { api, calculate } = apiAnswering(() => Promise.resolve('215'));
    render(<Calculator api={api} />);

    await click('2', '0', '0', 'Add', '1', '5', 'Equals');

    expect(await screen.findByRole('status')).toHaveTextContent('215');
    expect(screen.getByTestId('expression')).toHaveTextContent('200 + 15 =');
    expect(calculate).toHaveBeenCalledWith('add', ['200', '15'], expect.any(AbortSignal));
  });

  it('calculates with the keyboard', async () => {
    const { api, calculate } = apiAnswering(() => Promise.resolve('3'));
    render(<Calculator api={api} />);

    await userEvent.keyboard('12/4{Enter}');

    expect(await screen.findByRole('status')).toHaveTextContent(/^3$/);
    expect(calculate).toHaveBeenCalledWith('divide', ['12', '4'], expect.any(AbortSignal));
  });

  it('shows errors from the API', async () => {
    const { api } = apiAnswering(() =>
      Promise.reject(new ApiError('division_by_zero', 'cannot divide by zero', 422)),
    );
    render(<Calculator api={api} />);

    await click('5', 'Divide', '0', 'Equals');

    expect(await screen.findByRole('alert')).toHaveTextContent("Can't divide by zero");
  });

  it('is labelled for assistive technology', () => {
    const { api } = apiAnswering(() => Promise.resolve('0'));
    render(<Calculator api={api} />);
    expect(screen.getByRole('region', { name: 'Calculator' })).toBeInTheDocument();
  });
});
