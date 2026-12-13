import type { KeyAction } from './calculatorTypes';

const KEY_ACTIONS: Record<string, KeyAction> = {
  '.': { type: 'decimalPoint' },
  ',': { type: 'decimalPoint' },
  '+': { type: 'operator', operator: 'add' },
  '-': { type: 'operator', operator: 'subtract' },
  '*': { type: 'operator', operator: 'multiply' },
  x: { type: 'operator', operator: 'multiply' },
  '/': { type: 'operator', operator: 'divide' },
  '^': { type: 'operator', operator: 'power' },
  r: { type: 'squareRoot' },
  '%': { type: 'percent' },
  '=': { type: 'equals' },
  Enter: { type: 'equals' },
  Backspace: { type: 'backspace' },
  Escape: { type: 'clear' },
  Delete: { type: 'clear' },
  n: { type: 'toggleSign' },
};

/** The calculator action for a KeyboardEvent.key value, or null if there is none. */
export function actionForKey(key: string): KeyAction | null {
  if (/^\d$/.test(key)) {
    return { type: 'digit', digit: key };
  }
  return KEY_ACTIONS[key] ?? null;
}
