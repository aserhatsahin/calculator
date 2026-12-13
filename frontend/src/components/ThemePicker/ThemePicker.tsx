import { THEME_MODES, type ThemeMode } from '../../theme/theme';
import styles from './ThemePicker.module.css';

const LABELS: Record<ThemeMode, string> = { auto: 'Auto', day: 'Day', night: 'Night' };

export interface ThemePickerProps {
  mode: ThemeMode;
  onChange: (mode: ThemeMode) => void;
}

/** A segmented control to follow the clock or fix the scene to Day or Night. */
export function ThemePicker({ mode, onChange }: ThemePickerProps) {
  return (
    <fieldset className={styles.picker}>
      <legend className={styles.legend}>Scene</legend>
      {THEME_MODES.map((option) => (
        <label key={option} className={styles.option}>
          <input
            className={styles.input}
            type="radio"
            name="theme-mode"
            value={option}
            checked={mode === option}
            onChange={() => {
              onChange(option);
            }}
          />
          <span className={styles.text}>{LABELS[option]}</span>
        </label>
      ))}
    </fieldset>
  );
}
