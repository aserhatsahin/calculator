import type { CSSProperties } from 'react';
import type { DisplayModel } from '../../calculator/displayModel';
import styles from './Display.module.css';

export type DisplayProps = DisplayModel;

/**
 * The calculator screen: the expression line, the number and any error.
 * Screen readers hear each new result or error once.
 */
export function Display({ expression, value, error, isBusy }: DisplayProps) {
  // Long numbers shrink to fit instead of overflowing.
  const sizing = { '--value-length': Math.max(value.length, 1) } as CSSProperties;

  return (
    <div className={styles.display} aria-busy={isBusy}>
      <p className={styles.expression} data-testid="expression">
        {expression}
      </p>
      {error === null ? (
        <output className={styles.value} style={sizing} aria-live="polite" aria-atomic="true">
          {value}
        </output>
      ) : (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}
      <p className={styles.status} aria-hidden={!isBusy}>
        {isBusy ? 'Calculating…' : ''}
      </p>
    </div>
  );
}
