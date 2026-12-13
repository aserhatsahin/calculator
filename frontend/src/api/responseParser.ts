import { ApiError, INVALID_RESPONSE } from './apiError';
import { isJsonNumber } from './jsonNumber';
import type { DecimalString } from './types';

const RESULT_LITERAL = /"result"\s*:\s*(-?\d[\d.eE+-]*)/;

/**
 * Reads the result of a calculation response as text, digit for digit.
 * JSON.parse validates the body; the result is then taken from the raw text,
 * because JSON.parse would round it to a 64-bit float.
 */
export function parseCalculateResponse(text: string): DecimalString {
  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    throw invalidResponse();
  }
  if (
    typeof body !== 'object' ||
    body === null ||
    !('result' in body) ||
    typeof body.result !== 'number'
  ) {
    throw invalidResponse();
  }

  const literal = RESULT_LITERAL.exec(text)?.[1];
  if (literal === undefined || !isJsonNumber(literal)) {
    throw invalidResponse();
  }
  return literal;
}

function invalidResponse(): ApiError {
  return new ApiError(INVALID_RESPONSE, 'The server sent a response the app cannot read');
}
