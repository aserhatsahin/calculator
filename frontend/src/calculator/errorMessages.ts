const MESSAGES: Record<string, string> = {
  division_by_zero: "Can't divide by zero",
  not_a_real_number: 'Not a real number',
  result_out_of_range: 'Result is too large',
  operand_out_of_range: 'Number is too large',
  network_error: "Can't reach the server",
  timeout: 'The server took too long',
};

const FALLBACK = 'Something went wrong. Try again.';

/** A short, human message for an error code from the API or the client. */
export function errorMessage(code: string): string {
  return MESSAGES[code] ?? FALLBACK;
}
