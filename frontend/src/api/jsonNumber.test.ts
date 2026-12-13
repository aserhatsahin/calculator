import { isJsonNumber } from './jsonNumber';

describe('isJsonNumber', () => {
  it.each(['0', '-0', '42', '-3.25', '0.1', '1e308', '1.5E-3', '2e+10'])('accepts %s', (text) => {
    expect(isJsonNumber(text)).toBe(true);
  });

  it.each(['', '-', '01', '1.', '.5', '+1', '1e', 'NaN', 'Infinity', '1,000', ' 1', '0x10'])(
    'rejects %j',
    (text) => {
      expect(isJsonNumber(text)).toBe(false);
    },
  );
});
