import type { CalculatorApi } from '../../api/calculatorApi';
import rosette from '../../assets/tablet/arch-rosette.webp';
import type { KeyAction } from '../../calculator/calculatorTypes';
import { useCalculator } from '../../hooks/useCalculator';
import { useKeyboard } from '../../hooks/useKeyboard';
import { Display } from '../Display';
import { Keypad } from '../Keypad';
import styles from './Calculator.module.css';

export interface CalculatorProps {
  api: CalculatorApi;
  motionPaused?: boolean;
  onKeySound?: () => void;
}

/** The calculator: a display and a keypad, driven by clicks or the keyboard. */
export function Calculator({ api, motionPaused = false, onKeySound }: CalculatorProps) {
  const { display, press, equalsResultId } = useCalculator(api);
  useKeyboard(press, onKeySound);

  function pressOnScreenKey(action: KeyAction) {
    press(action);
    onKeySound?.();
  }

  return (
    <section
      className={styles.calculator}
      aria-label="Calculator"
      data-motion-paused={motionPaused}
    >
      <span className={styles.rosettePosition} aria-hidden="true">
        <span className={styles.rosetteTurn}>
          <img
            key={equalsResultId}
            className={styles.rosette}
            src={rosette}
            alt=""
            data-celebrate={equalsResultId > 0}
          />
        </span>
      </span>
      <Display {...display} />
      <Keypad onPress={pressOnScreenKey} />
    </section>
  );
}
