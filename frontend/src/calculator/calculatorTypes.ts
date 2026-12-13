import type { DecimalString, OperationName } from '../api/types';

/** Operators that combine the left operand with the next number. */
export type BinaryOperator = 'add' | 'subtract' | 'multiply' | 'divide' | 'power';

/**
 * What the number on the display currently is:
 * - typing:   the user is typing it, so digits are appended
 * - operator: an operator was just chosen and the display still shows the left operand
 * - result:   it came from the server, so the next digit starts a new number
 */
export type Entry = 'typing' | 'operator' | 'result';

/** What to do with a result when it arrives. */
export type AfterCalculation =
  | { kind: 'show-result'; operator: BinaryOperator }
  | { kind: 'continue-with'; operator: BinaryOperator }
  | { kind: 'replace-input' };

/** A calculation sent to the server and not yet answered. */
export interface PendingCalculation {
  id: number;
  operation: OperationName;
  operands: DecimalString[];
  then: AfterCalculation;
}

/** The last finished "a op b =", shown above the result. */
export interface CompletedCalculation {
  operator: BinaryOperator;
  left: DecimalString;
  right: DecimalString;
}

export interface CalculatorState {
  /** The number on the display. While typing it may end with "." */
  input: string;
  entry: Entry;
  left: DecimalString | null;
  operator: BinaryOperator | null;
  lastCalculation: CompletedCalculation | null;
  pending: PendingCalculation | null;
  /** Code of the last failure, such as "division_by_zero". */
  errorCode: string | null;
  nextRequestId: number;
}

/** Actions a user can trigger with the keypad or the keyboard. */
export type KeyAction =
  | { type: 'digit'; digit: string }
  | { type: 'decimalPoint' }
  | { type: 'toggleSign' }
  | { type: 'backspace' }
  | { type: 'clear' }
  | { type: 'operator'; operator: BinaryOperator }
  | { type: 'equals' }
  | { type: 'squareRoot' }
  | { type: 'percent' };

/** Actions that report the outcome of a pending calculation. */
export type CalculationAction =
  | { type: 'calculationSucceeded'; id: number; result: DecimalString }
  | { type: 'calculationFailed'; id: number; errorCode: string };

export type CalculatorAction = KeyAction | CalculationAction;
