import wide from '../../assets/scene/cloud-wide.webp';
import wisp from '../../assets/scene/cloud-wisp.webp';
import styles from './Scene.module.css';

/** The engraved cloud artwork uses the same coordinates as the valley. */
export function CloudWisps() {
  return (
    <g data-testid="clouds" className={styles.clouds}>
      <image className={styles.wideCloud} href={wide} x="835" y="75" width="530" height="102" />
      <image className={styles.cloudWisp} href={wisp} x="95" y="132" width="345" height="48" />
    </g>
  );
}
