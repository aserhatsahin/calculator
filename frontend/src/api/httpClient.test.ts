import { delay } from 'msw';
import { apiMock, http, HttpResponse, problemResponse } from '../test/apiMock';
import { ApiError } from './apiError';
import { createHttpClient } from './httpClient';

const client = createHttpClient({ baseUrl: '', timeoutMs: 200 });

async function capture(promise: Promise<unknown>): Promise<unknown> {
  try {
    await promise;
  } catch (error) {
    return error;
  }
  throw new Error('expected the request to fail');
}

describe('createHttpClient', () => {
  it('posts JSON and resolves with the response text', async () => {
    let received: { contentType: string | null; body: string } | undefined;
    apiMock.use(
      http.post('/api/v1/echo', async ({ request }) => {
        received = { contentType: request.headers.get('Content-Type'), body: await request.text() };
        return HttpResponse.text('{"ok":true}');
      }),
    );

    await expect(client.postJson('/api/v1/echo', '{"a":1}')).resolves.toBe('{"ok":true}');
    expect(received).toEqual({ contentType: 'application/json', body: '{"a":1}' });
  });

  it('turns a problem response into an ApiError with its code', async () => {
    apiMock.use(
      http.post('/api/v1/fail', () =>
        problemResponse(422, 'division_by_zero', 'cannot divide by zero'),
      ),
    );

    const error = await capture(client.postJson('/api/v1/fail', '{}'));
    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({
      code: 'division_by_zero',
      status: 422,
      message: 'cannot divide by zero',
    });
  });

  it('reports an error response that is not a problem as invalid', async () => {
    apiMock.use(http.post('/api/v1/fail', () => HttpResponse.text('Bad Gateway', { status: 502 })));

    const error = await capture(client.postJson('/api/v1/fail', '{}'));
    expect(error).toMatchObject({ code: 'invalid_response', status: 502 });
  });

  it('reports a network failure', async () => {
    apiMock.use(http.post('/api/v1/down', () => HttpResponse.error()));

    const error = await capture(client.postJson('/api/v1/down', '{}'));
    expect(error).toMatchObject({ code: 'network_error', status: null });
  });

  it('gives up after the timeout', async () => {
    apiMock.use(
      http.post('/api/v1/slow', async () => {
        await delay('infinite');
        return HttpResponse.text('never');
      }),
    );

    const error = await capture(client.postJson('/api/v1/slow', '{}'));
    expect(error).toMatchObject({ code: 'timeout' });
  });

  it('rejects with an AbortError when the caller cancels', async () => {
    apiMock.use(
      http.post('/api/v1/slow', async () => {
        await delay('infinite');
        return HttpResponse.text('never');
      }),
    );
    const controller = new AbortController();

    const pending = capture(client.postJson('/api/v1/slow', '{}', controller.signal));
    controller.abort();

    const error = await pending;
    expect(error).toBeInstanceOf(DOMException);
    expect((error as DOMException).name).toBe('AbortError');
  });
});
