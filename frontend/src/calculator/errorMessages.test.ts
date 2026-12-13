import { errorMessage } from './errorMessages';

describe('errorMessage', () => {
  it.each([
    ['division_by_zero', "Can't divide by zero"],
    ['not_a_real_number', 'Not a real number'],
    ['result_out_of_range', 'Result is too large'],
    ['operand_out_of_range', 'Number is too large'],
    ['network_error', "Can't reach the server"],
    ['timeout', 'The server took too long'],
  ])('%s → %s', (code, message) => {
    expect(errorMessage(code)).toBe(message);
  });

  it('falls back to a generic message', () => {
    expect(errorMessage('internal_error')).toBe('Something went wrong. Try again.');
  });
});
