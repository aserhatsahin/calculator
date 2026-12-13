import { useCallback, useEffect, useRef, useState } from 'react';
import tap from '../assets/sound/block-key-tap.wav';

const TAP_VOLUME = 0.22;

/** Plays one quiet tap for a user-initiated calculator key press. */
export function useKeySound() {
  const [enabled, setEnabled] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (!enabled) {
      return;
    }
    const audio = new Audio(tap);
    audio.volume = TAP_VOLUME;
    audioRef.current = audio;
    return () => {
      audio.pause();
      audioRef.current = null;
    };
  }, [enabled]);

  const play = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) {
      return;
    }
    // Restart one short sample so fast key presses never queue up audio.
    audio.currentTime = 0;
    void audio.play().catch(() => {
      // Browser audio restrictions can reject playback independently of the key press.
    });
  }, []);

  function toggle() {
    setEnabled((value) => !value);
  }

  return { enabled, toggle, play };
}
