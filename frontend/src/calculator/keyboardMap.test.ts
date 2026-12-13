import { actionForKey } from './keyboardMap';

describe('actionForKey', () => {
  it('maps digits', () => {
    expect(actionForKey('7')).toEqual({ type: 'digit', digit: '7' });
  });

  it.each([
    ['.', { type: 'decimalPoint' }],
    [',', { type: 'decimalPoint' }],
    ['+', { type: 'operator', operator: 'add' }],
    ['-', { type: 'operator', operator: 'subtract' }],
    ['*', { type: 'operator', operator: 'multiply' }],
    ['x', { type: 'operator', operator: 'multiply' }],
    ['/', { type: 'operator', operator: 'divide' }],
    ['^', { type: 'operator', operator: 'power' }],
    ['r', { type: 'squareRoot' }],
    ['%', { type: 'percent' }],
    ['=', { type: 'equals' }],
    ['Enter', { type: 'equals' }],
    ['Backspace', { type: 'backspace' }],
    ['Escape', { type: 'clear' }],
    ['Delete', { type: 'clear' }],
    ['n', { type: 'toggleSign' }],
  ])('maps %s', (key, action) => {
    expect(actionForKey(key)).toEqual(action);
  });

  it.each(['a', 'Shift', 'Tab', ' ', '12'])('ignores %j', (key) => {
    expect(actionForKey(key)).toBeNull();
  });
});
