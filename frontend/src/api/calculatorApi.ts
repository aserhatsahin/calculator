import type { HttpClient } from './httpClient';
import { isJsonNumber } from './jsonNumber';
import { parseCalculateResponse } from './responseParser';
import type { DecimalString, OperationName } from './types';

export interface CalculatorApi {
  /** Runs an operation on the server and resolves with the exact result. */
  calculate(
    operation: OperationName,
    operands: readonly DecimalString[],
    signal?: AbortSignal,
  ): Promise<DecimalString>;
}

export function createCalculatorApi(http: HttpClient): CalculatorApi {
  return {
    async calculate(operation, operands, signal) {
      for (const operand of operands) {
        if (!isJsonNumber(operand)) {
          throw new TypeError(`"${operand}" is not a JSON number`);
        }
      }
      // The operands are written into the body as they are, so no digit is
      // lost to a float conversion on the way.
      const body = `{"operands":[${operands.join(',')}]}`;
      const text = await http.postJson(`/api/v1/operations/${operation}`, body, signal);
      return parseCalculateResponse(text);
    },
  };
}
