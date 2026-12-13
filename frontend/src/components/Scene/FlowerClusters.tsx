import styles from './Scene.module.css';

/** A poppy head, drawn around (0, 0). */
function Poppy({ x, y, r }: { x: number; y: number; r: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse className={styles.petal} cx={-r * 0.45} cy={0} rx={r * 0.7} ry={r * 0.6} />
      <ellipse className={styles.petal} cx={r * 0.45} cy={0} rx={r * 0.7} ry={r * 0.6} />
      <ellipse className={styles.petal} cx={0} cy={-r * 0.35} rx={r * 0.75} ry={r * 0.55} />
      <circle className={styles.poppyHeart} r={r * 0.22} />
    </g>
  );
}

/** Grass blades and poppies rooted at (0, 0), growing upwards. */
function Cluster({ x, scale, poppies }: { x: number; scale: number; poppies: number }) {
  return (
    <g transform={`translate(${x} 941) scale(${scale})`}>
      <g className={styles.sway}>
        <path
          className={styles.blade}
          d="M-18 0C-22-30-30-55-44-78C-26-60-14-34-8 0ZM-4 0C-6-40-2-74 6-104C8-70 6-36 6 0ZM10 0C16-28 28-50 44-66C32-44 24-22 20 0Z"
        />
        <path className={styles.stem} d="M-2 0C-4-40-10-70-22-96M6 0C8-46 14-80 24-110" />
        <Poppy x={-22} y={-100} r={14} />
        {poppies > 1 && <Poppy x={24} y={-114} r={12} />}
      </g>
    </g>
  );
}

/** A few foreground clusters at the bottom left, swaying from their roots. */
export function FlowerClusters() {
  return (
    <g data-testid="flowers">
      <Cluster x={70} scale={1.1} poppies={2} />
      <Cluster x={190} scale={0.85} poppies={1} />
      <Cluster x={300} scale={0.7} poppies={2} />
    </g>
  );
}
