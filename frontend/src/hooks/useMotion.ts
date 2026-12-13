import { useState } from 'react';

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

export interface MotionState {
  paused: boolean;
  togglePaused: () => void;
}

/**
 * Whether the scenery moves. It starts still when the system asks for
 * reduced motion; the user can start or stop it either way.
 */
export function useMotion(): MotionState {
  const [paused, setPaused] = useState(prefersReducedMotion);
  return {
    paused,
    togglePaused: () => {
      setPaused((value) => !value);
    },
  };
}

function prefersReducedMotion(): boolean {
  return typeof window.matchMedia === 'function' && window.matchMedia(REDUCED_MOTION_QUERY).matches;
}
