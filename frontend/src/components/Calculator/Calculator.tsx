import type { CalculatorApi } from '../../api/calculatorApi';
import { useCalculator } from '../../hooks/useCalculator';
import { useKeyboard } from '../../hooks/useKeyboard';
import { Crystal } from '../Crystal';
import { Display } from '../Display';
import { Keypad } from '../Keypad';
import styles from './Calculator.module.css';

export interface CalculatorProps {
  api: CalculatorApi;
}

/** The calculator: a display and a keypad, driven by clicks or the keyboard. */
export function Calculator({ api }: CalculatorProps) {
  const { display, press, successCount } = useCalculator(api);
  useKeyboard(press);

  return (
    <section className={styles.calculator} aria-label="Calculator">
      <Display {...display} ornament={<Crystal flashKey={successCount} />} />
      <Keypad onPress={press} />
    </section>
  );
}
