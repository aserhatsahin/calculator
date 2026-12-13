import type { CalculatorState } from './calculatorTypes';
import { formatResult } from './formatNumber';
import { OPERATOR_SYMBOLS } from './operators';

/**
 * The line above the main number: "200 +" while an operator waits for its
 * second number, "200 + 15 =" right after a result, otherwise empty.
 */
export function describeExpression(state: CalculatorState): string {
  if (state.lastCalculation) {
    const { left, operator, right } = state.lastCalculation;
    return `${formatResult(left)} ${OPERATOR_SYMBOLS[operator]} ${formatResult(right)} =`;
  }
  if (state.left !== null && state.operator !== null) {
    return `${formatResult(state.left)} ${OPERATOR_SYMBOLS[state.operator]}`;
  }
  return '';
}
