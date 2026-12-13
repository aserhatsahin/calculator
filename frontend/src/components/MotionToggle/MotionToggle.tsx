import styles from '../../styles/controlButton.module.css';

export interface MotionToggleProps {
  paused: boolean;
  onToggle: () => void;
}

/**
 * One toggle that stops and restarts every moving part of the scene. Its name
 * stays "Pause motion"; aria-pressed says whether motion is paused.
 */
export function MotionToggle({ paused, onToggle }: MotionToggleProps) {
  return (
    <button type="button" className={styles.toggle} aria-pressed={paused} onClick={onToggle}>
      <svg className={styles.icon} viewBox="0 0 16 16" aria-hidden="true" focusable="false">
        {paused ? (
          <path d="M4 2.5L13 8L4 13.5Z" />
        ) : (
          <path d="M3.5 2.5H6.5V13.5H3.5ZM9.5 2.5H12.5V13.5H9.5Z" />
        )}
      </svg>
      <span className={styles.text}>Pause motion</span>
    </button>
  );
}
