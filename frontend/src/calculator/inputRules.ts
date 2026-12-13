import type { DecimalString } from '../api/types';

/** The most digits a typed number may have. */
export const MAX_INPUT_DIGITS = 16;

function digitCount(input: string): number {
  return input.replace(/[-.]/g, '').length;
}

/** Whether a displayed value can be edited using the ordinary digit keys. */
export function isEditableInput(input: string): boolean {
  return /^-?\d+(?:\.\d*)?$/.test(input) && digitCount(input) <= MAX_INPUT_DIGITS;
}

/** Appends a digit, replacing a lone zero and stopping at MAX_INPUT_DIGITS. */
export function appendDigit(input: string, digit: string): string {
  if (!/^\d$/.test(digit)) {
    throw new RangeError(`"${digit}" is not a digit`);
  }
  if (digitCount(input) >= MAX_INPUT_DIGITS) {
    return input;
  }
  if (input === '0') {
    return digit;
  }
  if (input === '-0') {
    return `-${digit}`;
  }
  return input + digit;
}

/** Adds a decimal point unless the number already has one. */
export function appendDecimalPoint(input: string): string {
  return input.includes('.') ? input : `${input}.`;
}

/** Switches the number between positive and negative. */
export function toggleSign(input: string): string {
  return input.startsWith('-') ? input.slice(1) : `-${input}`;
}

/** Removes the last typed character; an empty number becomes "0". */
export function deleteLastCharacter(input: string): string {
  const shorter = input.slice(0, -1);
  return shorter === '' || shorter === '-' ? '0' : shorter;
}

/** Turns what was typed into a JSON number: "12." becomes "12". */
export function toOperand(input: string): DecimalString {
  return input.endsWith('.') ? input.slice(0, -1) : input;
}
