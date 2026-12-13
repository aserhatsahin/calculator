import { defaultApiConfig } from './api/apiConfig';
import { createCalculatorApi } from './api/calculatorApi';
import { createHttpClient } from './api/httpClient';
import styles from './App.module.css';
import { Calculator } from './components/Calculator';
import { MotionToggle } from './components/MotionToggle';
import { Scene } from './components/Scene';
import { ThemePicker } from './components/ThemePicker';
import { useMotion } from './hooks/useMotion';
import { useTheme } from './hooks/useTheme';

const api = createCalculatorApi(createHttpClient(defaultApiConfig));

export function App() {
  const { mode, theme, setMode } = useTheme();
  const { paused, togglePaused } = useMotion();

  return (
    <div className={styles.app} data-theme={theme}>
      <div className={styles.backdrop}>
        <Scene theme={theme} paused={paused} />
      </div>
      <header className={styles.header}>
        <h1 className={styles.title}>Calculator</h1>
        <div className={styles.controls}>
          <ThemePicker mode={mode} onChange={setMode} />
          <MotionToggle paused={paused} onToggle={togglePaused} />
        </div>
      </header>
      <main className={styles.main}>
        <Calculator api={api} />
      </main>
    </div>
  );
}
