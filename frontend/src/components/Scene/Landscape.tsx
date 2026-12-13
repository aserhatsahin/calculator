import dayLarge from '../../assets/scene/landscape-day.webp';
import daySmall from '../../assets/scene/landscape-day-small.webp';
import nightLarge from '../../assets/scene/landscape-night.webp';
import nightSmall from '../../assets/scene/landscape-night-small.webp';
import type { Theme } from '../../theme/theme';
import styles from './Scene.module.css';

const IMAGES: Record<Theme, { large: string; small: string }> = {
  day: { large: dayLarge, small: daySmall },
  night: { large: nightLarge, small: nightSmall },
};

/** The engraved valley; small screens load a lighter copy. */
export function Landscape({ theme }: { theme: Theme }) {
  const { large, small } = IMAGES[theme];
  return (
    <picture>
      <source media="(max-width: 719px)" srcSet={small} />
      <img className={styles.landscape} src={large} alt="" data-theme={theme} />
    </picture>
  );
}
