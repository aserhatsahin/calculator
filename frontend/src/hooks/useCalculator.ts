import { useEffect, useMemo, useReducer } from 'react';
import { ApiError, isAbortError } from '../api/apiError';
import type { CalculatorApi } from '../api/calculatorApi';
import { calculatorReducer, initialState } from '../calculator/calculatorReducer';
import type { KeyAction } from '../calculator/calculatorTypes';
import { type DisplayModel, toDisplayModel } from '../calculator/displayModel';

/** Error code for failures that are not API errors. */
const UNEXPECTED_ERROR = 'unexpected_error';

export interface Calculator {
  display: DisplayModel;
  /** Sends a key press to the calculator. Stable across renders. */
  press: (action: KeyAction) => void;
}

/**
 * Runs the calculator state machine and sends its pending calculations to
 * the API. A calculation that is replaced or cleared is aborted, so a late
 * answer never overwrites a newer state.
 */
export function useCalculator(api: CalculatorApi): Calculator {
  const [state, dispatch] = useReducer(calculatorReducer, initialState);
  const { pending } = state;

  useEffect(() => {
    if (!pending) {
      return;
    }
    const controller = new AbortController();
    api.calculate(pending.operation, pending.operands, controller.signal).then(
      (result) => {
        dispatch({ type: 'calculationSucceeded', id: pending.id, result });
      },
      (error: unknown) => {
        if (isAbortError(error)) {
          return;
        }
        const errorCode = error instanceof ApiError ? error.code : UNEXPECTED_ERROR;
        dispatch({ type: 'calculationFailed', id: pending.id, errorCode });
      },
    );
    return () => {
      controller.abort();
    };
  }, [api, pending]);

  const display = useMemo(() => toDisplayModel(state), [state]);
  return { display, press: dispatch };
}
