import { act, renderHook } from '@testing-library/react';
import { useTheme } from './useTheme';

describe('useTheme', () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('starts in auto mode and follows the clock', () => {
    vi.setSystemTime(new Date(2026, 11, 13, 18, 59, 30));
    const { result } = renderHook(() => useTheme());
    expect(result.current).toMatchObject({ mode: 'auto', theme: 'day' });

    act(() => {
      vi.advanceTimersByTime(60_000);
    });
    expect(result.current.theme).toBe('night');
  });

  it('switches to a manual choice and remembers it', () => {
    vi.setSystemTime(new Date(2026, 11, 13, 12, 0));
    const { result, unmount } = renderHook(() => useTheme());

    act(() => {
      result.current.setMode('night');
    });
    expect(result.current).toMatchObject({ mode: 'night', theme: 'night' });
    unmount();

    const { result: next } = renderHook(() => useTheme());
    expect(next.current.mode).toBe('night');
  });

  it('ignores an invalid stored value', () => {
    window.localStorage.setItem('calculator.theme-mode', 'dusk');
    const { result } = renderHook(() => useTheme());
    expect(result.current.mode).toBe('auto');
  });
});
