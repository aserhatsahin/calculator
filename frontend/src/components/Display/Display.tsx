import type { CSSProperties, ReactNode } from 'react';
import type { DisplayModel } from '../../calculator/displayModel';
import styles from './Display.module.css';

export interface DisplayProps extends DisplayModel {
  /** Decoration shown at the right edge of the screen. */
  ornament?: ReactNode;
}

/**
 * The calculator screen and the message strip below it. The screen shows the
 * expression line and the number; the strip shows errors and the busy state.
 * Screen readers hear each new result or error once.
 */
export function Display({ expression, value, error, isBusy, ornament }: DisplayProps) {
  // Long numbers shrink to fit instead of overflowing.
  const sizing = { '--value-length': Math.max(value.length, 1) } as CSSProperties;

  return (
    <div className={styles.display} aria-busy={isBusy}>
      <div className={styles.screen}>
        <div className={styles.readout}>
          <p className={styles.expression} data-testid="expression">
            {expression}
          </p>
          {error === null ? (
            <output className={styles.value} style={sizing} aria-live="polite" aria-atomic="true">
              {value}
            </output>
          ) : (
            <p className={styles.value} aria-hidden="true">
              —
            </p>
          )}
        </div>
        <div className={styles.ornament}>{ornament}</div>
      </div>

      {error === null ? (
        <p className={styles.message} data-tone="muted">
          {isBusy ? 'Calculating…' : ''}
        </p>
      ) : (
        <p className={styles.message} data-tone="error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
