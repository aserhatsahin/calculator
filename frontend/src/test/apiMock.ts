import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';

/** Builds a problem+json response the way the Go API does. */
export function problemResponse(status: number, code: string, detail: string) {
  return HttpResponse.json(
    { type: 'about:blank', title: 'Error', status, detail, code },
    { status, headers: { 'Content-Type': 'application/problem+json' } },
  );
}

/**
 * A stand-in for the Go API in tests. Each test installs the handlers it
 * needs with apiMock.use(...); unhandled requests fail the test.
 */
export const apiMock = setupServer();

export { http, HttpResponse };
