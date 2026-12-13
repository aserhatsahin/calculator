/** Results with more significant digits than this are rounded for display. */
export const DISPLAY_DIGITS = 16;

/** Digits shown in scientific notation, used for very large or small results. */
const SCIENTIFIC_DIGITS = 10;

/** Results between 1e-6 and 1e16 are shown in plain notation. */
const SMALLEST_PLAIN_MAGNITUDE = -5;
const LARGEST_PLAIN_MAGNITUDE = DISPLAY_DIGITS;

/** Formats a number while it is being typed: "1234.5" → "1,234.5". */
export function formatInput(input: string): string {
  const negative = input.startsWith('-');
  const unsigned = negative ? input.slice(1) : input;
  const [integer = '0', ...fraction] = unsigned.split('.');
  const grouped = groupThousands(integer);
  const withFraction = unsigned.includes('.') ? `${grouped}.${fraction.join('')}` : grouped;
  return negative ? `-${withFraction}` : withFraction;
}

/**
 * Formats a result for the display, without converting it to a float:
 * plain notation with thousands separators for everyday magnitudes, rounded
 * to DISPLAY_DIGITS; scientific notation for very large or small values.
 */
export function formatResult(value: string): string {
  const parsed = parseDecimal(value);
  if (parsed.digits === '') {
    return '0';
  }
  const sign = parsed.negative ? '-' : '';
  const magnitude = parsed.digits.length + parsed.exponent;

  if (magnitude >= SMALLEST_PLAIN_MAGNITUDE && magnitude <= LARGEST_PLAIN_MAGNITUDE) {
    const rounded = roundDigits(parsed.digits, DISPLAY_DIGITS);
    // A carry ("999" → "1000") adds a digit but not to the value's scale.
    const exponent =
      parsed.exponent + parsed.digits.length - Math.min(parsed.digits.length, DISPLAY_DIGITS);
    return sign + formatInput(plainNotation(rounded, exponent));
  }

  const rounded = roundDigits(parsed.digits, SCIENTIFIC_DIGITS);
  const carried = rounded.length > Math.min(parsed.digits.length, SCIENTIFIC_DIGITS);
  const mantissaDigits = stripTrailingZeros(rounded);
  const mantissa =
    mantissaDigits.length > 1 ? `${mantissaDigits[0]}.${mantissaDigits.slice(1)}` : mantissaDigits;
  return `${sign}${mantissa}e${magnitude - 1 + (carried ? 1 : 0)}`;
}

interface ParsedDecimal {
  negative: boolean;
  /** Significant digits, without leading or trailing zeros ("" for zero). */
  digits: string;
  /** Power of ten of the last digit: value = digits × 10^exponent. */
  exponent: number;
}

function parseDecimal(value: string): ParsedDecimal {
  const match = /^(-?)(\d*)(?:\.(\d*))?(?:[eE]([+-]?\d+))?$/.exec(value);
  if (!match) {
    throw new RangeError(`"${value}" is not a decimal number`);
  }
  const [, sign = '', integer = '', fraction = '', exponent = '0'] = match;
  const all = (integer + fraction).replace(/^0+/, '');
  const significant = stripTrailingZeros(all);
  return {
    negative: sign === '-' && significant !== '',
    digits: significant,
    exponent: Number(exponent) - fraction.length + (all.length - significant.length),
  };
}

/** Rounds a digit string to at most `count` digits, half up; a carry can add one digit. */
function roundDigits(digits: string, count: number): string {
  if (digits.length <= count) {
    return digits;
  }
  const kept = digits.slice(0, count).split('').map(Number);
  if (Number(digits[count]) >= 5) {
    let i = kept.length - 1;
    while (i >= 0 && kept[i] === 9) {
      kept[i] = 0;
      i--;
    }
    if (i < 0) {
      kept.unshift(1);
    } else {
      kept[i] = (kept[i] ?? 0) + 1;
    }
  }
  return kept.join('');
}

function plainNotation(digits: string, exponent: number): string {
  if (exponent >= 0) {
    return digits + '0'.repeat(exponent);
  }
  const point = digits.length + exponent;
  const fraction = stripTrailingZeros(
    point > 0 ? digits.slice(point) : '0'.repeat(-point) + digits,
  );
  const integer = point > 0 ? digits.slice(0, point) : '0';
  return fraction === '' ? integer : `${integer}.${fraction}`;
}

function groupThousands(integer: string): string {
  return integer.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

function stripTrailingZeros(digits: string): string {
  return digits.replace(/0+$/, '');
}
