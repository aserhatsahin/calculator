import { fireEvent, renderHook } from '@testing-library/react';
import { useKeyboard } from './useKeyboard';

describe('useKeyboard', () => {
  it('turns calculator keys into actions', () => {
    const onAction = vi.fn();
    renderHook(() => {
      useKeyboard(onAction);
    });

    fireEvent.keyDown(window, { key: '7' });
    fireEvent.keyDown(window, { key: '+' });
    fireEvent.keyDown(window, { key: 'Enter' });

    expect(onAction.mock.calls).toEqual([
      [{ type: 'digit', digit: '7' }],
      [{ type: 'operator', operator: 'add' }],
      [{ type: 'equals' }],
    ]);
  });

  it('prevents the browser default for keys it handles', () => {
    renderHook(() => {
      useKeyboard(vi.fn());
    });
    const handled = fireEvent.keyDown(window, { key: '/' });
    const ignored = fireEvent.keyDown(window, { key: 'a' });

    expect(handled).toBe(false); // fireEvent returns false when preventDefault was called
    expect(ignored).toBe(true);
  });

  it('leaves browser shortcuts alone', () => {
    const onAction = vi.fn();
    renderHook(() => {
      useKeyboard(onAction);
    });

    fireEvent.keyDown(window, { key: 'r', metaKey: true });
    fireEvent.keyDown(window, { key: 'c', ctrlKey: true });
    fireEvent.keyDown(window, { key: '1', altKey: true });

    expect(onAction).not.toHaveBeenCalled();
  });

  it('lets Enter press a focused button', () => {
    const onAction = vi.fn();
    renderHook(() => {
      useKeyboard(onAction);
    });
    const button = document.createElement('button');
    document.body.append(button);

    fireEvent.keyDown(button, { key: 'Enter' });

    expect(onAction).not.toHaveBeenCalled();
    button.remove();
  });

  it('stops listening on unmount', () => {
    const onAction = vi.fn();
    const { unmount } = renderHook(() => {
      useKeyboard(onAction);
    });
    unmount();

    fireEvent.keyDown(window, { key: '7' });

    expect(onAction).not.toHaveBeenCalled();
  });
});
