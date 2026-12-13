import { ApiError } from './apiError';
import { parseCalculateResponse } from './responseParser';

describe('parseCalculateResponse', () => {
  it('keeps every digit of the result', () => {
    const text =
      '{"operation":"divide","operands":[1,3],"result":0.3333333333333333333333333333333333}';
    expect(parseCalculateResponse(text)).toBe('0.3333333333333333333333333333333333');
  });

  it('reads negative and exponent results', () => {
    expect(parseCalculateResponse('{"result":-2.5e-7}')).toBe('-2.5e-7');
  });

  it.each([
    ['not JSON', 'oops'],
    ['no result', '{"operation":"add"}'],
    ['a string result', '{"result":"3"}'],
    ['a null result', '{"result":null}'],
    ['an array body', '[1,2]'],
  ])('rejects %s', (_, text) => {
    expect(() => parseCalculateResponse(text)).toThrow(ApiError);
    try {
      parseCalculateResponse(text);
    } catch (error) {
      expect((error as ApiError).code).toBe('invalid_response');
    }
  });
});
