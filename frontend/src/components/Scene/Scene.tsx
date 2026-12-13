import type { Theme } from '../../theme/theme';
import { CloudWisps } from './CloudWisps';
import { FlowerClusters } from './FlowerClusters';
import { Landscape } from './Landscape';
import { MageWalker } from './MageWalker';
import styles from './Scene.module.css';

export interface SceneProps {
  theme: Theme;
  /** Stops the mage, the clouds and the flowers. */
  paused: boolean;
}

/**
 * The decorative valley behind the calculator. The illustration is a fixed
 * image; an SVG in the same coordinates (1672 × 941, cropped the same way)
 * carries everything that moves.
 */
export function Scene({ theme, paused }: SceneProps) {
  return (
    <div className={styles.scene} data-theme={theme} data-paused={paused} aria-hidden="true">
      <Landscape theme={theme} />
      <svg className={styles.overlay} viewBox="0 0 1672 941" preserveAspectRatio="xMinYMid slice">
        <CloudWisps />
        <MageWalker paused={paused} />
        <FlowerClusters />
      </svg>
    </div>
  );
}
