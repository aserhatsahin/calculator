import type { KeyAction } from '../../calculator/calculatorTypes';
import type { KeySpan, KeyVariant } from '../Key';

export interface KeyDefinition {
  label: string;
  ariaLabel: string;
  variant: KeyVariant;
  span?: KeySpan;
  action: KeyAction;
}

function digit(value: string, span?: KeySpan): KeyDefinition {
  return {
    label: value,
    ariaLabel: value,
    variant: 'digit',
    action: { type: 'digit', digit: value },
    ...(span ? { span } : {}),
  };
}

function operator(
  label: string,
  ariaLabel: string,
  op: Extract<KeyAction, { type: 'operator' }>['operator'],
): KeyDefinition {
  return { label, ariaLabel, variant: 'operator', action: { type: 'operator', operator: op } };
}

/** The keys in reading order: a four-column grid, row by row. */
export const KEYPAD_LAYOUT: readonly KeyDefinition[] = [
  { label: 'AC', ariaLabel: 'Clear', variant: 'clear', action: { type: 'clear' } },
  { label: '⌫', ariaLabel: 'Delete', variant: 'function', action: { type: 'backspace' } },
  { label: '±', ariaLabel: 'Change sign', variant: 'function', action: { type: 'toggleSign' } },
  operator('÷', 'Divide', 'divide'),

  {
    label: 'xʸ',
    ariaLabel: 'Power',
    variant: 'function',
    action: { type: 'operator', operator: 'power' },
  },
  { label: '√', ariaLabel: 'Square root', variant: 'function', action: { type: 'squareRoot' } },
  { label: '%', ariaLabel: 'Percent', variant: 'function', action: { type: 'percent' } },
  operator('×', 'Multiply', 'multiply'),

  digit('7'),
  digit('8'),
  digit('9'),
  operator('−', 'Subtract', 'subtract'),

  digit('4'),
  digit('5'),
  digit('6'),
  operator('+', 'Add', 'add'),

  digit('1'),
  digit('2'),
  digit('3'),
  { label: '=', ariaLabel: 'Equals', variant: 'equals', span: 'tall', action: { type: 'equals' } },

  digit('0', 'wide'),
  { label: '.', ariaLabel: 'Decimal point', variant: 'digit', action: { type: 'decimalPoint' } },
];
