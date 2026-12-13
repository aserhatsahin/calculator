import { initialState } from './calculatorReducer';
import type { CalculatorState } from './calculatorTypes';
import { toDisplayModel } from './displayModel';

function state(overrides: Partial<CalculatorState>): CalculatorState {
  return { ...initialState, ...overrides };
}

describe('toDisplayModel', () => {
  it('starts at zero', () => {
    expect(toDisplayModel(initialState)).toEqual({
      expression: '',
      value: '0',
      error: null,
      isBusy: false,
    });
  });

  it('shows typed numbers as typed, with separators', () => {
    expect(toDisplayModel(state({ input: '1234.', entry: 'typing' })).value).toBe('1,234.');
  });

  it('rounds long results for display', () => {
    const model = toDisplayModel(
      state({ input: '0.3333333333333333333333333333333333', entry: 'result' }),
    );
    expect(model.value).toBe('0.3333333333333333');
  });

  it('shows the error message', () => {
    expect(toDisplayModel(state({ errorCode: 'division_by_zero' })).error).toBe(
      "Can't divide by zero",
    );
  });

  it('is busy while a calculation is pending', () => {
    const pending = {
      id: 1,
      operation: 'sqrt' as const,
      operands: ['4'],
      then: { kind: 'replace-input' as const },
    };
    expect(toDisplayModel(state({ pending })).isBusy).toBe(true);
  });
});
