import type { ApiConfig } from './apiConfig';
import { ApiError, INVALID_RESPONSE, NETWORK_ERROR, TIMEOUT } from './apiError';
import type { ProblemDetails } from './types';

export interface HttpClient {
  /**
   * POSTs a JSON body and resolves with the response text of a 2xx answer.
   * Rejects with an ApiError, or with an AbortError if `signal` aborts.
   */
  postJson(path: string, body: string, signal?: AbortSignal): Promise<string>;
}

export function createHttpClient(config: ApiConfig): HttpClient {
  return {
    async postJson(path, body, signal) {
      const timeout = new AbortController();
      const timer = setTimeout(() => {
        timeout.abort();
      }, config.timeoutMs);
      const cancel = () => {
        timeout.abort();
      };
      signal?.addEventListener('abort', cancel, { once: true });

      try {
        const response = await fetch(new URL(path, config.baseUrl || window.location.origin), {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json, application/problem+json',
          },
          body,
          signal: timeout.signal,
        });
        const text = await response.text();
        if (!response.ok) {
          throw errorFromResponse(response.status, text);
        }
        return text;
      } catch (error) {
        if (signal?.aborted) {
          throw new DOMException('The request was cancelled', 'AbortError');
        }
        if (timeout.signal.aborted) {
          throw new ApiError(TIMEOUT, `No response within ${config.timeoutMs} ms`);
        }
        if (error instanceof ApiError) {
          throw error;
        }
        throw new ApiError(NETWORK_ERROR, 'The server could not be reached', null, error);
      } finally {
        clearTimeout(timer);
        signal?.removeEventListener('abort', cancel);
      }
    },
  };
}

function errorFromResponse(status: number, text: string): ApiError {
  const problem = parseProblem(text);
  if (!problem) {
    return new ApiError(INVALID_RESPONSE, `Unexpected ${status} response`, status);
  }
  return new ApiError(problem.code, problem.detail ?? problem.title, status);
}

function parseProblem(text: string): ProblemDetails | null {
  try {
    const body: unknown = JSON.parse(text);
    if (
      typeof body === 'object' &&
      body !== null &&
      'code' in body &&
      typeof body.code === 'string'
    ) {
      return body as ProblemDetails;
    }
  } catch {
    // Not JSON: handled as an invalid response.
  }
  return null;
}
