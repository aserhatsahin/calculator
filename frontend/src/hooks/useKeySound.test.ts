import { act, renderHook } from '@testing-library/react';
import { useKeySound } from './useKeySound';

class FakeAudio {
  static instances: FakeAudio[] = [];
  volume = 1;
  currentTime = 5;
  play = vi.fn(() => Promise.resolve());
  pause = vi.fn();
  constructor(readonly src: string) {
    FakeAudio.instances.push(this);
  }
}

describe('useKeySound', () => {
  beforeEach(() => {
    FakeAudio.instances = [];
    vi.stubGlobal('Audio', FakeAudio);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('is off by default and plays nothing', () => {
    const { result } = renderHook(() => useKeySound());
    expect(result.current.enabled).toBe(false);

    act(() => {
      result.current.play();
    });
    expect(FakeAudio.instances).toHaveLength(0);
  });

  it('plays one quiet tap from the start when enabled', () => {
    const { result } = renderHook(() => useKeySound());
    act(() => {
      result.current.toggle();
    });

    act(() => {
      result.current.play();
    });

    const [audio] = FakeAudio.instances;
    expect(audio?.volume).toBeLessThan(0.5);
    expect(audio?.currentTime).toBe(0);
    expect(audio?.play).toHaveBeenCalledOnce();
  });

  it('stops and releases the sample when turned off', () => {
    const { result } = renderHook(() => useKeySound());
    act(() => {
      result.current.toggle();
    });
    const [audio] = FakeAudio.instances;

    act(() => {
      result.current.toggle();
    });
    act(() => {
      result.current.play();
    });

    expect(audio?.pause).toHaveBeenCalled();
    expect(audio?.play).not.toHaveBeenCalled();
  });

  it('ignores playback the browser refuses', () => {
    const { result } = renderHook(() => useKeySound());
    act(() => {
      result.current.toggle();
    });
    const [audio] = FakeAudio.instances;
    audio?.play.mockReturnValueOnce(Promise.reject(new Error('NotAllowedError')));

    expect(() => {
      result.current.play();
    }).not.toThrow();
  });
});
