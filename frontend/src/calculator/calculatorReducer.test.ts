import { calculatorReducer, initialState } from './calculatorReducer';
import type { CalculatorAction, CalculatorState, KeyAction } from './calculatorTypes';

/** Applies key actions in order, starting from the initial state. */
function press(...actions: KeyAction[]): CalculatorState {
  return pressFrom(initialState, ...actions);
}

function pressFrom(state: CalculatorState, ...actions: CalculatorAction[]): CalculatorState {
  return actions.reduce(calculatorReducer, state);
}

/** Types a number such as "12.5" or "-3" key by key. */
function type(number: string): KeyAction[] {
  const keys: KeyAction[] = [];
  for (const char of number.replace('-', '')) {
    keys.push(char === '.' ? { type: 'decimalPoint' } : { type: 'digit', digit: char });
  }
  if (number.startsWith('-')) {
    keys.push({ type: 'toggleSign' });
  }
  return keys;
}

const add: KeyAction = { type: 'operator', operator: 'add' };
const multiply: KeyAction = { type: 'operator', operator: 'multiply' };
const divide: KeyAction = { type: 'operator', operator: 'divide' };
const equals: KeyAction = { type: 'equals' };
const backspace: KeyAction = { type: 'backspace' };

/** Answers the pending calculation as the server would. */
function answer(state: CalculatorState, result: string): CalculatorState {
  if (!state.pending) {
    throw new Error('no calculation is pending');
  }
  return calculatorReducer(state, { type: 'calculationSucceeded', id: state.pending.id, result });
}

function fail(state: CalculatorState, errorCode: string): CalculatorState {
  if (!state.pending) {
    throw new Error('no calculation is pending');
  }
  return calculatorReducer(state, { type: 'calculationFailed', id: state.pending.id, errorCode });
}

describe('typing', () => {
  it('builds a number from digits, a point and a sign', () => {
    expect(press(...type('-12.5')).input).toBe('-12.5');
  });

  it('deletes the last character', () => {
    expect(press(...type('123'), { type: 'backspace' }).input).toBe('12');
  });

  it('starts a new number after a result', () => {
    const shown = answer(press(...type('2'), add, ...type('3'), equals), '5');
    expect(pressFrom(shown, { type: 'digit', digit: '7' }).input).toBe('7');
    expect(pressFrom(shown, { type: 'decimalPoint' }).input).toBe('0.');
  });

  it('does not delete digits of a result', () => {
    const shown = answer(press(...type('2'), add, ...type('3'), equals), '5');
    expect(pressFrom(shown, { type: 'backspace' }).input).toBe('5');
  });
});

describe('binary operations', () => {
  it('asks the server to compute a op b on equals', () => {
    const state = press(...type('200'), add, ...type('15'), equals);
    expect(state.pending).toMatchObject({ operation: 'add', operands: ['200', '15'] });
  });

  it('shows the result and the finished expression', () => {
    const state = answer(press(...type('200'), add, ...type('15'), equals), '215');
    expect(state).toMatchObject({
      input: '215',
      entry: 'result',
      left: null,
      operator: null,
      pending: null,
      lastCalculation: { left: '200', operator: 'add', right: '15' },
    });
  });

  it('chains operators left to right: 2 + 3 × 4 = 20', () => {
    let state = press(...type('2'), add, ...type('3'), multiply);
    expect(state.pending).toMatchObject({ operation: 'add', operands: ['2', '3'] });

    state = answer(state, '5');
    expect(state).toMatchObject({ input: '5', left: '5', operator: 'multiply', entry: 'operator' });

    state = pressFrom(state, ...type('4'), equals);
    expect(state.pending).toMatchObject({ operation: 'multiply', operands: ['5', '4'] });
  });

  it('replaces the operator when another one is pressed straight after', () => {
    const state = press(...type('8'), add, divide);
    expect(state).toMatchObject({ left: '8', operator: 'divide', pending: null });
  });

  it('lets the user edit the first operand after erasing the operator', () => {
    const state = press(...type('-12.'), add, backspace);
    expect(state).toMatchObject({
      input: '-12.',
      entry: 'typing',
      left: null,
      operator: null,
      pending: null,
    });
    expect(pressFrom(state, ...type('5'), divide, ...type('2'), equals).pending?.operands).toEqual([
      '-12.5',
      '2',
    ]);
  });

  it('edits the second operand once entry has started', () => {
    const state = press(...type('12'), add, ...type('34'), backspace, equals);
    expect(state.pending).toMatchObject({ operation: 'add', operands: ['12', '3'] });
  });

  it.each(['3', '0', '-3'])('waits for a new operand after deleting %s', (right) => {
    const waiting = press(...type('12'), add, ...type(right), backspace);
    expect(waiting).toMatchObject({
      input: '12',
      entry: 'operator',
      left: '12',
      operator: 'add',
      pending: null,
    });
    expect(pressFrom(waiting, ...type('4'), equals).pending?.operands).toEqual(['12', '4']);
    expect(pressFrom(waiting, backspace, ...type('5'))).toMatchObject({
      input: '125',
      entry: 'typing',
      left: null,
      operator: null,
    });
  });

  it('erases a chained operator and keeps the intermediate result', () => {
    const state = answer(press(...type('2'), add, ...type('3'), multiply), '5');
    expect(pressFrom(state, backspace, ...type('6'))).toMatchObject({
      input: '56',
      left: null,
      operator: null,
    });
  });

  it('keeps the precision of a result that cannot be edited with the digit keys', () => {
    const state = answer(
      press(...type('1'), divide, ...type('3'), multiply),
      '0.33333333333333333',
    );
    expect(pressFrom(state, backspace)).toMatchObject({
      input: '0.33333333333333333',
      entry: 'result',
      left: null,
      operator: null,
    });
  });

  it('uses the left operand twice when equals follows an operator', () => {
    const state = press(...type('5'), add, equals);
    expect(state.pending).toMatchObject({ operation: 'add', operands: ['5', '5'] });
  });

  it('ignores equals without an operator', () => {
    const state = press(...type('5'), equals);
    expect(state.pending).toBeNull();
  });

  it('sends a typed trailing point as a whole number', () => {
    const state = press(...type('12.'), add, ...type('1'), equals);
    expect(state.pending?.operands).toEqual(['12', '1']);
  });

  it('continues from a result', () => {
    let state = answer(press(...type('2'), add, ...type('3'), equals), '5');
    state = pressFrom(state, multiply, ...type('10'), equals);
    expect(state.pending).toMatchObject({ operation: 'multiply', operands: ['5', '10'] });
  });
});

describe('square root and percent', () => {
  it('takes the square root of the number on the display', () => {
    let state = press(...type('81'), { type: 'squareRoot' });
    expect(state.pending).toMatchObject({ operation: 'sqrt', operands: ['81'] });

    state = answer(state, '9');
    expect(state).toMatchObject({ input: '9', entry: 'result' });
  });

  it('takes a percentage of the left operand: 200 + 15 % = 230', () => {
    let state = press(...type('200'), add, ...type('15'), { type: 'percent' });
    expect(state.pending).toMatchObject({ operation: 'percentage', operands: ['200', '15'] });

    state = answer(state, '30');
    expect(state).toMatchObject({ input: '30', left: '200', operator: 'add' });

    state = pressFrom(state, equals);
    expect(state.pending).toMatchObject({ operation: 'add', operands: ['200', '30'] });
  });

  it('applies the pending operator when one follows a percentage', () => {
    const state = pressFrom(
      answer(press(...type('200'), add, ...type('15'), { type: 'percent' }), '30'),
      multiply,
    );
    expect(state.pending).toMatchObject({ operation: 'add', operands: ['200', '30'] });
  });

  it('turns a lone percentage into a fraction', () => {
    const state = press(...type('15'), { type: 'percent' });
    expect(state.pending).toMatchObject({ operation: 'percentage', operands: ['15', '1'] });
  });
});

describe('while a calculation is pending', () => {
  it('ignores every key but clear', () => {
    const pending = press(...type('1'), add, ...type('2'), equals);
    expect(pressFrom(pending, { type: 'digit', digit: '9' }, add, equals)).toBe(pending);
  });

  it('clear cancels the calculation and its late answer is ignored', () => {
    const pending = press(...type('1'), add, ...type('2'), equals);
    const id = pending.pending?.id ?? 0;

    const cleared = pressFrom(pending, { type: 'clear' });
    expect(cleared).toMatchObject({ input: '0', pending: null, left: null });

    expect(calculatorReducer(cleared, { type: 'calculationSucceeded', id, result: '3' })).toBe(
      cleared,
    );
  });

  it('gives each request a new ID', () => {
    const first = press(...type('81'), { type: 'squareRoot' });
    const second = pressFrom(answer(first, '9'), { type: 'squareRoot' });
    expect(second.pending?.id).toBe((first.pending?.id ?? 0) + 1);
  });
});

describe('errors', () => {
  it('shows the error and resets the calculation', () => {
    const state = fail(press(...type('5'), divide, ...type('0'), equals), 'division_by_zero');
    expect(state).toMatchObject({
      errorCode: 'division_by_zero',
      input: '0',
      left: null,
      operator: null,
      pending: null,
    });
  });

  it('clears the error on the next key', () => {
    const failed = fail(press(...type('5'), divide, ...type('0'), equals), 'division_by_zero');
    const state = pressFrom(failed, { type: 'digit', digit: '4' });
    expect(state).toMatchObject({ errorCode: null, input: '4' });
  });

  it('ignores a failure for a calculation that is no longer pending', () => {
    const state = press(...type('5'));
    expect(
      calculatorReducer(state, { type: 'calculationFailed', id: 99, errorCode: 'timeout' }),
    ).toBe(state);
  });
});
