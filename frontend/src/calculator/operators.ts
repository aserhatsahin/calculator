import type { BinaryOperator } from './calculatorTypes';

/** How each operator is written on the display. */
export const OPERATOR_SYMBOLS: Record<BinaryOperator, string> = {
  add: '+',
  subtract: '−',
  multiply: '×',
  divide: '÷',
  power: '^',
};
