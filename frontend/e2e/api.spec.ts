import { expect, test } from '@playwright/test';

// The REST API, called the way any client would. In development the Vite
// server forwards /api and /healthz to the Go service.

test('reports that it is healthy', async ({ request }) => {
  const response = await request.get('/healthz');
  expect(response.status()).toBe(200);
  expect(await response.json()).toEqual({ status: 'ok' });
});

test('lists the operations', async ({ request }) => {
  const response = await request.get('/api/v1/operations');
  const body = (await response.json()) as { operations: { name: string }[] };
  expect(body.operations.map((operation) => operation.name)).toEqual([
    'add',
    'subtract',
    'multiply',
    'divide',
    'power',
    'sqrt',
    'percentage',
  ]);
});

test('calculates and answers in JSON', async ({ request }) => {
  const response = await request.post('/api/v1/operations/multiply', {
    data: { operands: [1.5, 4] },
  });
  expect(response.status()).toBe(200);
  expect(await response.json()).toEqual({ operation: 'multiply', operands: [1.5, 4], result: 6 });
});

test('rejects invalid input with a problem and a code', async ({ request }) => {
  const cases = [
    { path: 'divide', data: { operands: [1, 0] }, status: 422, code: 'division_by_zero' },
    { path: 'add', data: { operands: [1] }, status: 400, code: 'wrong_operand_count' },
    { path: 'add', data: { operands: ['1', 2] }, status: 400, code: 'invalid_operand' },
    { path: 'add', data: { operands: [1, 2], extra: true }, status: 400, code: 'unknown_field' },
    { path: 'modulo', data: { operands: [1, 2] }, status: 404, code: 'unknown_operation' },
  ];
  for (const { path, data, status, code } of cases) {
    const response = await request.post(`/api/v1/operations/${path}`, { data });
    expect(response.status(), path).toBe(status);
    expect(response.headers()['content-type']).toContain('application/problem+json');
    expect(((await response.json()) as { code: string }).code).toBe(code);
  }
});
