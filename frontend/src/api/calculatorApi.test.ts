import { apiMock, http, HttpResponse } from '../test/apiMock';
import { createCalculatorApi } from './calculatorApi';
import { createHttpClient } from './httpClient';

const api = createCalculatorApi(createHttpClient({ baseUrl: '', timeoutMs: 1000 }));

describe('createCalculatorApi', () => {
  it('posts the operands as written and returns the exact result', async () => {
    let body = '';
    apiMock.use(
      http.post('/api/v1/operations/divide', async ({ request }) => {
        body = await request.text();
        return HttpResponse.text(
          '{"operation":"divide","operands":[1,3],"result":0.3333333333333333333333333333333333}',
          { headers: { 'Content-Type': 'application/json' } },
        );
      }),
    );

    await expect(api.calculate('divide', ['1', '3'])).resolves.toBe(
      '0.3333333333333333333333333333333333',
    );
    expect(body).toBe('{"operands":[1,3]}');
  });

  it('keeps digits a float would lose', async () => {
    let body = '';
    apiMock.use(
      http.post('/api/v1/operations/add', async ({ request }) => {
        body = await request.text();
        return HttpResponse.text('{"result":12345678901234567890.1}');
      }),
    );

    await api.calculate('add', ['12345678901234567890', '0.1']);
    expect(body).toBe('{"operands":[12345678901234567890,0.1]}');
  });

  it('refuses an operand that is not a JSON number', async () => {
    await expect(api.calculate('add', ['1', 'NaN'])).rejects.toThrow(TypeError);
  });
});
