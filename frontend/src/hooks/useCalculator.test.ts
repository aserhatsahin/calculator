import { act, renderHook, waitFor } from '@testing-library/react';
import { ApiError } from '../api/apiError';
import type { CalculatorApi } from '../api/calculatorApi';
import type { KeyAction } from '../calculator/calculatorTypes';
import { useCalculator } from './useCalculator';

/** A fake API; `calculate` is the mock to assert on. */
function fakeApi(implementation: CalculatorApi['calculate']) {
  const calculate = vi.fn(implementation);
  const api: CalculatorApi = { calculate };
  return { api, calculate };
}

/** An API whose answers never arrive unless the caller aborts. */
function hangingApi() {
  return fakeApi(
    (_operation, _operands, signal) =>
      new Promise((_, reject) => {
        signal?.addEventListener('abort', () => {
          reject(new DOMException('cancelled', 'AbortError'));
        });
      }),
  );
}

function pressAll(press: (action: KeyAction) => void, actions: KeyAction[]) {
  for (const action of actions) {
    act(() => {
      press(action);
    });
  }
}

const twoPlusThree: KeyAction[] = [
  { type: 'digit', digit: '2' },
  { type: 'operator', operator: 'add' },
  { type: 'digit', digit: '3' },
  { type: 'equals' },
];

describe('useCalculator', () => {
  it('sends the calculation to the API and shows the result', async () => {
    const { api, calculate } = fakeApi(() => Promise.resolve('5'));
    const { result } = renderHook(() => useCalculator(api));

    pressAll(result.current.press, twoPlusThree);

    await waitFor(() => {
      expect(result.current.display).toMatchObject({
        value: '5',
        expression: '2 + 3 =',
        isBusy: false,
      });
    });
    expect(calculate).toHaveBeenCalledWith('add', ['2', '3'], expect.any(AbortSignal));
  });

  it('is busy while waiting for the answer', () => {
    const { api } = hangingApi();
    const { result } = renderHook(() => useCalculator(api));

    pressAll(result.current.press, twoPlusThree);

    expect(result.current.display.isBusy).toBe(true);
  });

  it('shows the message for an API error', async () => {
    const { api } = fakeApi(() =>
      Promise.reject(new ApiError('division_by_zero', 'cannot divide by zero', 422)),
    );
    const { result } = renderHook(() => useCalculator(api));

    pressAll(result.current.press, twoPlusThree);

    await waitFor(() => {
      expect(result.current.display.error).toBe("Can't divide by zero");
    });
  });

  it('shows a generic message for an unexpected failure', async () => {
    const { api } = fakeApi(() => Promise.reject(new Error('boom')));
    const { result } = renderHook(() => useCalculator(api));

    pressAll(result.current.press, twoPlusThree);

    await waitFor(() => {
      expect(result.current.display.error).toBe('Something went wrong. Try again.');
    });
  });

  it('aborts the request when the calculator is cleared', () => {
    const { api, calculate } = hangingApi();
    const { result } = renderHook(() => useCalculator(api));

    pressAll(result.current.press, twoPlusThree);
    const signal = calculate.mock.calls[0]?.[2];
    pressAll(result.current.press, [{ type: 'clear' }]);

    expect(signal?.aborted).toBe(true);
    expect(result.current.display).toMatchObject({ value: '0', isBusy: false, error: null });
  });

  it('counts successful calculations only', async () => {
    let answer: Promise<string> = Promise.resolve('5');
    const { api } = fakeApi(() => answer);
    const { result } = renderHook(() => useCalculator(api));
    expect(result.current.successCount).toBe(0);

    pressAll(result.current.press, twoPlusThree);
    await waitFor(() => {
      expect(result.current.successCount).toBe(1);
    });

    answer = Promise.reject(new ApiError('division_by_zero', 'cannot divide by zero', 422));
    pressAll(result.current.press, [
      { type: 'operator', operator: 'divide' },
      { type: 'digit', digit: '0' },
      { type: 'equals' },
    ]);
    await waitFor(() => {
      expect(result.current.display.error).toBe("Can't divide by zero");
    });
    expect(result.current.successCount).toBe(1);
  });

  it('keeps press stable across renders', () => {
    const { api } = hangingApi();
    const { result, rerender } = renderHook(() => useCalculator(api));
    const first = result.current.press;
    rerender();
    expect(result.current.press).toBe(first);
  });
});
