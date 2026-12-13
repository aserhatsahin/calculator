import {
  appendDecimalPoint,
  appendDigit,
  deleteLastCharacter,
  MAX_INPUT_DIGITS,
  toggleSign,
  toOperand,
} from './inputRules';

describe('appendDigit', () => {
  it.each([
    ['0', '5', '5'],
    ['-0', '5', '-5'],
    ['12', '3', '123'],
    ['0.', '0', '0.0'],
    ['1.5', '7', '1.57'],
  ])('%s + %s → %s', (input, digit, expected) => {
    expect(appendDigit(input, digit)).toBe(expected);
  });

  it(`stops at ${MAX_INPUT_DIGITS} digits`, () => {
    const full = '1'.repeat(MAX_INPUT_DIGITS);
    expect(appendDigit(full, '2')).toBe(full);
    expect(appendDigit(`-0.${'1'.repeat(MAX_INPUT_DIGITS - 1)}`, '2')).toBe(
      `-0.${'1'.repeat(MAX_INPUT_DIGITS - 1)}`,
    );
  });

  it('rejects anything but a digit', () => {
    expect(() => appendDigit('1', 'a')).toThrow(RangeError);
  });
});

describe('appendDecimalPoint', () => {
  it('adds one point at most', () => {
    expect(appendDecimalPoint('12')).toBe('12.');
    expect(appendDecimalPoint('12.5')).toBe('12.5');
  });
});

describe('toggleSign', () => {
  it('switches between positive and negative', () => {
    expect(toggleSign('3.5')).toBe('-3.5');
    expect(toggleSign('-3.5')).toBe('3.5');
    expect(toggleSign('0')).toBe('-0');
  });
});

describe('deleteLastCharacter', () => {
  it.each([
    ['123', '12'],
    ['1.', '1'],
    ['7', '0'],
    ['-7', '0'],
    ['0', '0'],
  ])('%s → %s', (input, expected) => {
    expect(deleteLastCharacter(input)).toBe(expected);
  });
});

describe('toOperand', () => {
  it('drops a trailing decimal point', () => {
    expect(toOperand('12.')).toBe('12');
    expect(toOperand('12.5')).toBe('12.5');
    expect(toOperand('-0.')).toBe('-0');
  });
});
