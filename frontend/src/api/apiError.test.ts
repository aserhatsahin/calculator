import { ApiError, isAbortError } from './apiError';

describe('ApiError', () => {
  it('keeps the code, status and cause', () => {
    const cause = new Error('socket closed');
    const error = new ApiError('network_error', 'The server could not be reached', null, cause);

    expect(error).toBeInstanceOf(Error);
    expect(error.name).toBe('ApiError');
    expect(error.code).toBe('network_error');
    expect(error.status).toBeNull();
    expect(error.cause).toBe(cause);
  });

  it('defaults to no status and no cause', () => {
    const error = new ApiError('division_by_zero', 'cannot divide by zero');
    expect(error.status).toBeNull();
    expect(error.cause).toBeUndefined();
  });
});

describe('isAbortError', () => {
  it('recognises an AbortError', () => {
    expect(isAbortError(new DOMException('cancelled', 'AbortError'))).toBe(true);
  });

  it('ignores other errors', () => {
    expect(isAbortError(new DOMException('other', 'TimeoutError'))).toBe(false);
    expect(isAbortError(new Error('AbortError'))).toBe(false);
  });
});
