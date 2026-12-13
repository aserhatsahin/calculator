import styles from './Key.module.css';

export type KeyVariant = 'digit' | 'function' | 'operator' | 'clear' | 'equals';
export type KeySpan = 'wide' | 'tall';

export interface KeyProps {
  label: string;
  /** Spoken name, for keys whose label is a symbol such as "÷". */
  ariaLabel: string;
  variant: KeyVariant;
  span?: KeySpan;
  onPress: () => void;
}

/** One calculator key. */
export function Key({ label, ariaLabel, variant, span, onPress }: KeyProps) {
  return (
    <button
      type="button"
      className={styles.key}
      data-variant={variant}
      data-span={span}
      aria-label={ariaLabel === label ? undefined : ariaLabel}
      onClick={onPress}
    >
      {label}
    </button>
  );
}
