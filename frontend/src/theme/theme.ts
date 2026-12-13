/** The two scenes the page can show. */
export type Theme = 'day' | 'night';

/** What the user picked: follow the clock, or a fixed scene. */
export type ThemeMode = 'auto' | Theme;

export const THEME_MODES: readonly ThemeMode[] = ['auto', 'day', 'night'];

/** Day runs from 06:00 to 18:59 local time; night covers the rest. */
const DAY_STARTS_AT_HOUR = 6;
const NIGHT_STARTS_AT_HOUR = 19;

export function themeForTime(date: Date): Theme {
  const hour = date.getHours();
  return hour >= DAY_STARTS_AT_HOUR && hour < NIGHT_STARTS_AT_HOUR ? 'day' : 'night';
}

/** The scene to show for a mode at a given moment. */
export function resolveTheme(mode: ThemeMode, now: Date): Theme {
  return mode === 'auto' ? themeForTime(now) : mode;
}

export function isThemeMode(value: unknown): value is ThemeMode {
  return typeof value === 'string' && (THEME_MODES as readonly string[]).includes(value);
}
