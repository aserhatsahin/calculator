import styles from './Scene.module.css';

/** An engraved wisp of cloud, about 180 × 30 image pixels. */
function Wisp() {
  return (
    <>
      <path
        className={styles.wispFill}
        d="M2 22C18 12 40 10 58 15C72 4 96 1 114 11C132 3 156 6 178 18C160 27 120 29 80 28C48 28 20 27 2 22Z"
      />
      <path
        className={styles.wispLines}
        d="M24 20C34 15 44 15 52 19M66 14C74 8 86 7 94 12M104 18C114 12 126 11 136 15M140 20C150 16 160 17 168 20M30 24H150"
      />
    </>
  );
}

/** Two slow wisps drifting in the open sky, clear of the calculator. */
export function CloudWisps() {
  return (
    <g data-testid="clouds">
      <g className={styles.wispSlow} transform="translate(845 45)">
        <Wisp />
      </g>
      <g className={styles.wispSlower} transform="translate(360 200) scale(0.7)">
        <Wisp />
      </g>
    </g>
  );
}
