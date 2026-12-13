import { useEffect, useRef, useState } from 'react';
import forestWhisper from '../assets/sound/forest-whisper-theme.mp3';
import oldTowerInn from '../assets/sound/the-old-tower-inn.mp3';
import type { Theme } from '../theme/theme';

const TRACKS = {
  day: { title: 'The Old Tower Inn', source: oldTowerInn },
  night: { title: 'Forest Whisper Theme', source: forestWhisper },
};

const MUSIC_VOLUME = 0.4;

/** One quiet loop follows the active scene while music is enabled. */
export function useBackgroundMusic(theme: Theme) {
  const track = TRACKS[theme];
  const [enabled, setEnabled] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    const audio = audioRef.current;
    return () => {
      if (audio && !audio.paused) {
        audio.pause();
      }
    };
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (enabled && audio && audio.getAttribute('src') !== track.source) {
      playTrack(audio, track.source);
    }
  }, [enabled, track.source]);

  function playTrack(audio: HTMLAudioElement, source: string) {
    if (audio.getAttribute('src') !== source) {
      audio.src = source;
    }
    void audio.play().catch((error: unknown) => {
      // Changing track or stopping playback can interrupt an earlier play request.
      if (error instanceof DOMException && error.name === 'AbortError') {
        return;
      }
      if (audioRef.current === audio && audio.getAttribute('src') === source) {
        setEnabled(false);
      }
    });
  }

  function toggle() {
    const audio = audioRef.current;
    if (!audio) {
      return;
    }
    if (enabled) {
      audio.pause();
      setEnabled(false);
      return;
    }

    audio.volume = MUSIC_VOLUME;
    // Start in the click handler so the browser recognizes the user gesture.
    playTrack(audio, track.source);
    setEnabled(true);
  }

  return { audioRef, enabled, toggle, track };
}
