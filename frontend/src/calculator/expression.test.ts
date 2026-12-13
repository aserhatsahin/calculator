import { initialState } from './calculatorReducer';
import { describeExpression } from './expression';

describe('describeExpression', () => {
  it('is empty when nothing is pending', () => {
    expect(describeExpression(initialState)).toBe('');
  });

  it('shows the left operand and the operator', () => {
    expect(describeExpression({ ...initialState, left: '1200', operator: 'divide' })).toBe(
      '1,200 ÷',
    );
  });

  it('shows the finished calculation after equals', () => {
    const state = {
      ...initialState,
      lastCalculation: { left: '200', operator: 'add' as const, right: '15' },
    };
    expect(describeExpression(state)).toBe('200 + 15 =');
  });
});
