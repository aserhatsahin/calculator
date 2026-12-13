import { useEffect, useState } from 'react';
import { isThemeMode, resolveTheme, type Theme, type ThemeMode } from '../theme/theme';

const STORAGE_KEY = 'calculator.theme-mode';
const CLOCK_CHECK_MS = 60_000;

export interface ThemeState {
  mode: ThemeMode;
  theme: Theme;
  setMode: (mode: ThemeMode) => void;
}

/**
 * The page theme. Auto mode follows the local clock and is checked every
 * minute; a manual Day or Night choice is remembered between visits.
 */
export function useTheme(): ThemeState {
  const [mode, setModeState] = useState<ThemeMode>(readStoredMode);
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    if (mode !== 'auto') {
      return;
    }
    const timer = setInterval(() => {
      setNow(new Date());
    }, CLOCK_CHECK_MS);
    return () => {
      clearInterval(timer);
    };
  }, [mode]);

  function setMode(next: ThemeMode) {
    setModeState(next);
    setNow(new Date());
    storeMode(next);
  }

  return { mode, theme: resolveTheme(mode, now), setMode };
}

function readStoredMode(): ThemeMode {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    return isThemeMode(stored) ? stored : 'auto';
  } catch {
    return 'auto'; // storage can be unavailable, e.g. in private modes
  }
}

function storeMode(mode: ThemeMode) {
  try {
    window.localStorage.setItem(STORAGE_KEY, mode);
  } catch {
    // Not remembering the choice is acceptable.
  }
}
