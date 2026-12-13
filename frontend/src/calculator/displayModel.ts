import type { CalculatorState } from './calculatorTypes';
import { errorMessage } from './errorMessages';
import { describeExpression } from './expression';
import { formatInput, formatResult } from './formatNumber';

/** Everything the display shows, as ready-to-render text. */
export interface DisplayModel {
  /** The line above the number, such as "200 + 15 =". */
  expression: string;
  /** The main number. */
  value: string;
  /** A message when the last calculation failed, otherwise null. */
  error: string | null;
  /** True while a calculation is waiting for the server. */
  isBusy: boolean;
}

export function toDisplayModel(state: CalculatorState): DisplayModel {
  return {
    expression: describeExpression(state),
    value: state.entry === 'typing' ? formatInput(state.input) : formatResult(state.input),
    error: state.errorCode === null ? null : errorMessage(state.errorCode),
    isBusy: state.pending !== null,
  };
}
