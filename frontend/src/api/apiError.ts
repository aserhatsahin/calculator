/** Error codes for failures that happen before the API can answer. */
export const NETWORK_ERROR = 'network_error';
export const TIMEOUT = 'timeout';
export const INVALID_RESPONSE = 'invalid_response';

/**
 * A failed API call. `code` is either a problem code sent by the API (such as
 * "division_by_zero") or one of the client-side codes above.
 */
export class ApiError extends Error {
  override readonly name = 'ApiError';
  readonly code: string;
  /** The HTTP status, or null when no response arrived. */
  readonly status: number | null;

  constructor(code: string, message: string, status: number | null = null, cause?: unknown) {
    super(message, cause === undefined ? undefined : { cause });
    this.code = code;
    this.status = status;
  }
}

/** Reports whether a request was cancelled by its caller. */
export function isAbortError(error: unknown): boolean {
  return error instanceof DOMException && error.name === 'AbortError';
}
