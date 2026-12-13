import styles from './Crystal.module.css';

export interface CrystalProps {
  /**
   * Changes each time a calculation succeeds; every change lights up two
   * facets once. Zero means nothing has succeeded yet.
   */
  flashKey: number;
}

const FACETS = {
  topLeft: '20,2 4,32 14,32',
  topMiddle: '20,2 14,32 26,32',
  topRight: '20,2 26,32 36,32',
  bottomLeft: '4,32 14,32 20,62',
  bottomMiddle: '14,32 26,32 20,62',
  bottomRight: '26,32 36,32 20,62',
};

/** The faceted green crystal set into the right edge of the display. */
export function Crystal({ flashKey }: CrystalProps) {
  return (
    <svg className={styles.crystal} viewBox="0 0 48 64" aria-hidden="true" focusable="false">
      <polygon className={styles.light} points={FACETS.topLeft} />
      <polygon className={styles.base} points={FACETS.topRight} />
      <polygon className={styles.base} points={FACETS.bottomLeft} />
      <polygon className={styles.dark} points={FACETS.bottomRight} />
      {/* Re-keyed on every success so the flash animation plays again. */}
      <g key={flashKey} className={styles.lit} data-flashing={flashKey > 0}>
        <polygon className={styles.light} points={FACETS.topMiddle} />
        <polygon className={styles.base} points={FACETS.bottomMiddle} />
      </g>
      <polygon className={styles.outline} points="20,2 4,32 20,62 36,32" />
      <path className={styles.edges} d="M4 32H36M14 32L20 2L26 32M14 32L20 62L26 32" />
      <path
        className={styles.sparkle}
        d="M41 6L42.2 10.8L47 12L42.2 13.2L41 18L39.8 13.2L35 12L39.8 10.8Z"
      />
    </svg>
  );
}
