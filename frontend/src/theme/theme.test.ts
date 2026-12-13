import { isThemeMode, resolveTheme, themeForTime } from './theme';

function at(hours: number, minutes = 0): Date {
  return new Date(2026, 11, 13, hours, minutes);
}

describe('themeForTime', () => {
  it.each([
    [at(6, 0), 'day'],
    [at(12, 30), 'day'],
    [at(18, 59), 'day'],
    [at(19, 0), 'night'],
    [at(0, 0), 'night'],
    [at(5, 59), 'night'],
  ])('%s is %s', (date, theme) => {
    expect(themeForTime(date)).toBe(theme);
  });
});

describe('resolveTheme', () => {
  it('follows the clock in auto mode', () => {
    expect(resolveTheme('auto', at(9))).toBe('day');
    expect(resolveTheme('auto', at(22))).toBe('night');
  });

  it('keeps a manual choice whatever the time', () => {
    expect(resolveTheme('night', at(9))).toBe('night');
    expect(resolveTheme('day', at(22))).toBe('day');
  });
});

describe('isThemeMode', () => {
  it('accepts the three modes only', () => {
    expect(isThemeMode('auto')).toBe(true);
    expect(isThemeMode('night')).toBe(true);
    expect(isThemeMode('dusk')).toBe(false);
    expect(isThemeMode(null)).toBe(false);
  });
});
