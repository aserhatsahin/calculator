import { defaultApiConfig } from './api/apiConfig';
import { createCalculatorApi } from './api/calculatorApi';
import { createHttpClient } from './api/httpClient';
import styles from './App.module.css';
import { AudioMenu } from './components/AudioMenu';
import { Calculator } from './components/Calculator';
import { MotionToggle } from './components/MotionToggle';
import { Scene } from './components/Scene';
import { ThemePicker } from './components/ThemePicker';
import { useBackgroundMusic } from './hooks/useBackgroundMusic';
import { useKeySound } from './hooks/useKeySound';
import { useMotion } from './hooks/useMotion';
import { useTheme } from './hooks/useTheme';

const api = createCalculatorApi(createHttpClient(defaultApiConfig));

export function App() {
  const { mode, theme, setMode } = useTheme();
  const { paused, togglePaused } = useMotion();
  const { audioRef, enabled: musicEnabled, toggle: toggleMusic, track } = useBackgroundMusic(theme);
  const keySound = useKeySound();

  return (
    <div className={styles.app} data-theme={theme}>
      <audio ref={audioRef} preload="none" loop hidden />
      <div className={styles.backdrop}>
        <Scene theme={theme} paused={paused} />
      </div>
      <header className={styles.header}>
        <h1 className={styles.title}>Calculator</h1>
        <div className={styles.controls}>
          <ThemePicker mode={mode} onChange={setMode} />
          <MotionToggle paused={paused} onToggle={togglePaused} />
          <AudioMenu
            trackTitle={track.title}
            musicEnabled={musicEnabled}
            keySoundEnabled={keySound.enabled}
            onToggleMusic={toggleMusic}
            onToggleKeySound={keySound.toggle}
          />
        </div>
      </header>
      <main className={styles.main}>
        <Calculator api={api} motionPaused={paused} onKeySound={keySound.play} />
      </main>
    </div>
  );
}
