import { formatInput, formatResult } from './formatNumber';

describe('formatInput', () => {
  it.each([
    ['0', '0'],
    ['1234', '1,234'],
    ['-1234567', '-1,234,567'],
    ['1234.', '1,234.'],
    ['1234.5678', '1,234.5678'],
    ['-0.', '-0.'],
  ])('%s → %s', (input, expected) => {
    expect(formatInput(input)).toBe(expected);
  });
});

describe('formatResult', () => {
  it.each([
    ['0', '0'],
    ['-0', '0'],
    ['42', '42'],
    ['1234567.5', '1,234,567.5'],
    ['-0.25', '-0.25'],
    ['0.000012', '0.000012'],
    ['1.50', '1.5'],
    ['1e3', '1,000'],
  ])('keeps %s plain → %s', (value, expected) => {
    expect(formatResult(value)).toBe(expected);
  });

  it.each([
    ['0.3333333333333333333333333333333333', '0.3333333333333333'],
    ['0.6666666666666666666666666666666667', '0.6666666666666667'],
    ['1.414213562373095048801688724209698', '1.414213562373095'],
    ['9999999999999999.9', '10,000,000,000,000,000'],
  ])('rounds %s to 16 digits → %s', (value, expected) => {
    expect(formatResult(value)).toBe(expected);
  });

  it.each([
    ['100000000000000000', '1e17'],
    ['-123456789012345678901234567890', '-1.23456789e29'],
    ['0.0000001', '1e-7'],
    ['0.00000012345678906', '1.234567891e-7'],
    [`1${'0'.repeat(308)}`, '1e308'],
    ['99999999999999999999', '1e20'],
  ])('uses scientific notation for %s → %s', (value, expected) => {
    expect(formatResult(value)).toBe(expected);
  });

  it('rejects text that is not a number', () => {
    expect(() => formatResult('abc')).toThrow(RangeError);
  });
});
