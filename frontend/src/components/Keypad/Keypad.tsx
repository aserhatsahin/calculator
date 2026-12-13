import type { KeyAction } from '../../calculator/calculatorTypes';
import { Key } from '../Key';
import styles from './Keypad.module.css';
import { KEYPAD_LAYOUT } from './keypadLayout';

export interface KeypadProps {
  onPress: (action: KeyAction) => void;
}

/** The grid of calculator keys. */
export function Keypad({ onPress }: KeypadProps) {
  return (
    <div className={styles.keypad} role="group" aria-label="Keypad">
      {KEYPAD_LAYOUT.map((key) => (
        <Key
          key={key.ariaLabel}
          label={key.label}
          ariaLabel={key.ariaLabel}
          variant={key.variant}
          {...(key.span ? { span: key.span } : {})}
          onPress={() => {
            onPress(key.action);
          }}
        />
      ))}
    </div>
  );
}
