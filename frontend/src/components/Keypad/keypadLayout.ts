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

/** The keys in reading order: a four-column grid, row by row. */
export const KEYPAD_LAYOUT: readonly KeyDefinition[] = [
  { label: 'AC', ariaLabel: 'Clear', variant: 'function', action: { type: 'clear' } },
  { label: '⌫', ariaLabel: 'Delete', variant: 'function', action: { type: 'backspace' } },
  { label: '%', ariaLabel: 'Percent', variant: 'function', action: { type: 'percent' } },
  {
    label: '÷',
    ariaLabel: 'Divide',
    variant: 'operator',
    action: { type: 'operator', operator: 'divide' },
  },

  { label: '√', ariaLabel: 'Square root', variant: 'function', action: { type: 'squareRoot' } },
  {
    label: 'xʸ',
    ariaLabel: 'Power',
    variant: 'operator',
    action: { type: 'operator', operator: 'power' },
  },
  { label: '±', ariaLabel: 'Change sign', variant: 'function', action: { type: 'toggleSign' } },
  {
    label: '×',
    ariaLabel: 'Multiply',
    variant: 'operator',
    action: { type: 'operator', operator: 'multiply' },
  },

  digit('7'),
  digit('8'),
  digit('9'),
  {
    label: '−',
    ariaLabel: 'Subtract',
    variant: 'operator',
    action: { type: 'operator', operator: 'subtract' },
  },

  digit('4'),
  digit('5'),
  digit('6'),
  {
    label: '+',
    ariaLabel: 'Add',
    variant: 'operator',
    action: { type: 'operator', operator: 'add' },
  },

  digit('1'),
  digit('2'),
  digit('3'),
  { label: '=', ariaLabel: 'Equals', variant: 'equals', span: 'tall', action: { type: 'equals' } },

  digit('0', 'wide'),
  { label: '.', ariaLabel: 'Decimal point', variant: 'digit', action: { type: 'decimalPoint' } },
];
