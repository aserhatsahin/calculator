import { act, renderHook } from '@testing-library/react';
import { useMotion } from './useMotion';

function mockReducedMotion(reduce: boolean) {
  vi.stubGlobal(
    'matchMedia',
    vi.fn((query: string) => ({ matches: reduce && query.includes('reduce'), media: query })),
  );
}

describe('useMotion', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('moves by default', () => {
    mockReducedMotion(false);
    const { result } = renderHook(() => useMotion());
    expect(result.current.paused).toBe(false);
  });

  it('starts still when reduced motion is preferred', () => {
    mockReducedMotion(true);
    const { result } = renderHook(() => useMotion());
    expect(result.current.paused).toBe(true);
  });

  it('toggles', () => {
    mockReducedMotion(false);
    const { result } = renderHook(() => useMotion());

    act(() => {
      result.current.togglePaused();
    });
    expect(result.current.paused).toBe(true);

    act(() => {
      result.current.togglePaused();
    });
    expect(result.current.paused).toBe(false);
  });
});
