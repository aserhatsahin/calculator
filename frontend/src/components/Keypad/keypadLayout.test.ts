import { KEYPAD_LAYOUT } from './keypadLayout';

describe('KEYPAD_LAYOUT', () => {
  it('gives every key a unique spoken name', () => {
    const names = KEYPAD_LAYOUT.map((key) => key.ariaLabel);
    expect(new Set(names).size).toBe(names.length);
  });

  it('has every digit once', () => {
    const digits = KEYPAD_LAYOUT.flatMap((key) =>
      key.action.type === 'digit' ? [key.action.digit] : [],
    );
    expect(digits.sort()).toEqual(['0', '1', '2', '3', '4', '5', '6', '7', '8', '9']);
  });

  it('offers every operation the assignment asks for', () => {
    const operators = KEYPAD_LAYOUT.flatMap((key) =>
      key.action.type === 'operator' ? [key.action.operator] : [],
    );
    expect(operators.sort()).toEqual(['add', 'divide', 'multiply', 'power', 'subtract']);

    const types = KEYPAD_LAYOUT.map((key) => key.action.type);
    for (const type of ['squareRoot', 'percent', 'equals', 'clear', 'backspace'] as const) {
      expect(types).toContain(type);
    }
  });

  it('fills a four-column grid without gaps', () => {
    const cells = KEYPAD_LAYOUT.reduce(
      (total, key) => total + (key.span === 'wide' || key.span === 'tall' ? 2 : 1),
      0,
    );
    expect(cells % 4).toBe(0);
  });
});
