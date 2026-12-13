import type { DecimalString, OperationName } from '../api/types';
import type {
  AfterCalculation,
  CalculatorAction,
  CalculatorState,
  KeyAction,
  PendingCalculation,
} from './calculatorTypes';
import {
  appendDecimalPoint,
  appendDigit,
  deleteLastCharacter,
  isEditableInput,
  toggleSign,
  toOperand,
} from './inputRules';

export const initialState: CalculatorState = {
  input: '0',
  entry: 'typing',
  left: null,
  operator: null,
  lastCalculation: null,
  pending: null,
  errorCode: null,
  nextRequestId: 1,
};

/**
 * The calculator as a pure state machine. It never computes: arithmetic is
 * requested by setting `pending`, which the useCalculator hook sends to the
 * API, and the answer comes back as calculationSucceeded or calculationFailed.
 *
 * Operators apply left to right, like a pocket calculator:
 * 2 + 3 × 4 = gives 20.
 */
export function calculatorReducer(
  state: CalculatorState,
  action: CalculatorAction,
): CalculatorState {
  switch (action.type) {
    case 'calculationSucceeded':
      return state.pending?.id === action.id
        ? applyResult(state, state.pending, action.result)
        : state;
    case 'calculationFailed':
      return state.pending?.id === action.id
        ? { ...reset(state), errorCode: action.errorCode, entry: 'result' }
        : state;
    case 'clear':
      return reset(state);
    default:
      // While waiting for the server, only "clear" is accepted.
      return state.pending ? state : handleKey({ ...state, errorCode: null }, action);
  }
}

function handleKey(state: CalculatorState, action: Exclude<KeyAction, { type: 'clear' }>) {
  const typing = state.entry === 'typing';
  switch (action.type) {
    case 'digit':
      return {
        ...state,
        input: appendDigit(typing ? state.input : '0', action.digit),
        entry: 'typing' as const,
        lastCalculation: null,
      };
    case 'decimalPoint':
      return {
        ...state,
        input: appendDecimalPoint(typing ? state.input : '0'),
        entry: 'typing' as const,
        lastCalculation: null,
      };
    case 'toggleSign':
      return { ...state, input: toggleSign(state.input) };
    case 'backspace':
      if (state.entry === 'operator') {
        const entry: CalculatorState['entry'] = isEditableInput(state.input) ? 'typing' : 'result';
        return { ...state, entry, left: null, operator: null, lastCalculation: null };
      }
      if (typing && state.left !== null && /^-?\d$/.test(state.input)) {
        return { ...state, input: state.left, entry: 'operator' as const };
      }
      return typing ? { ...state, input: deleteLastCharacter(state.input) } : state;
    case 'operator':
      if (state.left !== null && state.operator !== null && state.entry !== 'operator') {
        return request(state, state.operator, [state.left, toOperand(state.input)], {
          kind: 'continue-with',
          operator: action.operator,
        });
      }
      return {
        ...state,
        left: toOperand(state.input),
        operator: action.operator,
        entry: 'operator' as const,
        lastCalculation: null,
      };
    case 'equals':
      if (state.left === null || state.operator === null) {
        return state;
      }
      return request(state, state.operator, [state.left, toOperand(state.input)], {
        kind: 'show-result',
        operator: state.operator,
      });
    case 'squareRoot':
      return request(state, 'sqrt', [toOperand(state.input)], { kind: 'replace-input' });
    case 'percent': {
      // "200 + 15 %" takes 15 percent of 200; a lone "15 %" is 15 ÷ 100.
      const operands =
        state.left !== null && state.operator !== null
          ? [state.left, toOperand(state.input)]
          : [toOperand(state.input), '1'];
      return request(state, 'percentage', operands, { kind: 'replace-input' });
    }
  }
}

function request(
  state: CalculatorState,
  operation: OperationName,
  operands: DecimalString[],
  then: AfterCalculation,
): CalculatorState {
  return {
    ...state,
    pending: { id: state.nextRequestId, operation, operands, then },
    nextRequestId: state.nextRequestId + 1,
  };
}

function applyResult(
  state: CalculatorState,
  pending: PendingCalculation,
  result: DecimalString,
): CalculatorState {
  const next: CalculatorState = { ...state, input: result, entry: 'result', pending: null };
  switch (pending.then.kind) {
    case 'show-result':
      return {
        ...next,
        left: null,
        operator: null,
        lastCalculation: {
          operator: pending.then.operator,
          left: pending.operands[0] ?? '0',
          right: pending.operands[1] ?? '0',
        },
      };
    case 'continue-with':
      return { ...next, left: result, operator: pending.then.operator, entry: 'operator' };
    case 'replace-input':
      return next;
  }
}

/** Back to the initial state; request IDs keep counting so stale answers are ignored. */
function reset(state: CalculatorState): CalculatorState {
  return { ...initialState, nextRequestId: state.nextRequestId };
}
