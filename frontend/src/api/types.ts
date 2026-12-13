/**
 * A number written as a JSON number literal, such as "0.1" or "-2.5e3".
 * Numbers stay text from the keypad to the API and back: a JavaScript
 * number keeps only ~17 digits, while the API returns up to 34.
 */
export type DecimalString = string;

/** The operations the API offers at POST /api/v1/operations/{name}. */
export type OperationName =
  'add' | 'subtract' | 'multiply' | 'divide' | 'power' | 'sqrt' | 'percentage';

/** RFC 9457 problem details, the body of every API error. */
export interface ProblemDetails {
  type: string;
  title: string;
  status: number;
  detail?: string;
  instance?: string;
  code: string;
}
