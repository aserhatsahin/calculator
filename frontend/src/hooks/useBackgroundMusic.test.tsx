import { act, renderHook } from '@testing-library/react';
import type { MockInstance } from 'vitest';
import type { Theme } from '../theme/theme';
import { useBackgroundMusic } from './useBackgroundMusic';

/** Renders the hook with a real <audio> element attached to its ref. */
function renderMusic(theme: Theme) {
  const audio = document.createElement('audio');
  const hook = renderHook(({ current }: { current: Theme }) => useBackgroundMusic(current), {
    initialProps: { current: theme },
  });
  hook.result.current.audioRef.current = audio;
  return { ...hook, audio };
}

describe('useBackgroundMusic', () => {
  let play: MockInstance<HTMLMediaElement['play']>;
  let pause: MockInstance<HTMLMediaElement['pause']>;

  beforeEach(() => {
    play = vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue(undefined);
    pause = vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => undefined);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('is off by default and names the track for the theme', () => {
    const { result } = renderMusic('day');
    expect(result.current.enabled).toBe(false);
    expect(result.current.track.title).toBe('The Old Tower Inn');
    expect(play).not.toHaveBeenCalled();
  });

  it('plays the theme track quietly when turned on, and pauses when turned off', () => {
    const { result, audio } = renderMusic('night');

    act(() => {
      result.current.toggle();
    });
    expect(result.current.enabled).toBe(true);
    expect(audio.getAttribute('src')).toContain('forest-whisper-theme');
    expect(audio.volume).toBeLessThan(0.5);
    expect(play).toHaveBeenCalled();

    act(() => {
      result.current.toggle();
    });
    expect(result.current.enabled).toBe(false);
    expect(pause).toHaveBeenCalled();
  });

  it('switches track with the theme while playing', () => {
    const { result, audio, rerender } = renderMusic('day');
    act(() => {
      result.current.toggle();
    });

    rerender({ current: 'night' });

    expect(audio.getAttribute('src')).toContain('forest-whisper-theme');
  });

  it('turns itself off when the browser refuses to play', async () => {
    play.mockRejectedValue(new DOMException('blocked', 'NotAllowedError'));
    const { result } = renderMusic('day');

    await act(async () => {
      result.current.toggle();
      await Promise.resolve();
    });

    expect(result.current.enabled).toBe(false);
  });
});
