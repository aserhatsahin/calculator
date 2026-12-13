export interface Point {
  x: number;
  y: number;
}

export interface RoutePosition extends Point {
  /** True when the route heads left at this point. */
  headingLeft: boolean;
}

export interface Route {
  length: number;
  /** The position `distance` units along the route, clamped to its ends. */
  at(distance: number): RoutePosition;
}

/**
 * The winding path in the landscape, in image pixels (1672 × 941): from just
 * below the poppy field, past the village, up the ramp around the cliff and
 * into the arch of the tower.
 */
export const PATH_POINTS: readonly Point[] = [
  { x: 395, y: 990 },
  { x: 410, y: 931 },
  { x: 485, y: 881 },
  { x: 590, y: 821 },
  { x: 630, y: 761 },
  { x: 648, y: 711 },
  { x: 660, y: 682 },
  { x: 630, y: 657 },
  { x: 550, y: 641 },
  { x: 495, y: 627 },
  { x: 540, y: 607 },
  { x: 600, y: 598 },
  { x: 645, y: 582 },
  { x: 672, y: 556 },
  { x: 690, y: 534 },
  { x: 735, y: 520 },
  { x: 752, y: 503 },
  { x: 728, y: 490 },
  { x: 745, y: 472 },
  { x: 758, y: 455 },
  { x: 740, y: 443 },
  { x: 695, y: 424 },
  { x: 655, y: 404 },
  { x: 650, y: 384 },
  { x: 692, y: 371 },
  { x: 722, y: 352 },
  { x: 733, y: 334 },
];

const SAMPLES_PER_SEGMENT = 12;

/** Builds a smooth route through the points (a Catmull-Rom spline). */
export function buildRoute(points: readonly Point[]): Route {
  if (points.length < 2) {
    throw new RangeError('a route needs at least two points');
  }
  const samples = sampleSpline(points);
  const distances = [0];
  for (let i = 1; i < samples.length; i++) {
    distances.push(
      (distances[i - 1] ?? 0) + distanceBetween(sampleAt(samples, i - 1), sampleAt(samples, i)),
    );
  }
  const length = distances[distances.length - 1] ?? 0;

  return {
    length,
    at(distance) {
      const d = Math.min(Math.max(distance, 0), length);
      let low = 0;
      let high = distances.length - 1;
      while (high - low > 1) {
        const mid = (low + high) >> 1;
        if ((distances[mid] ?? 0) <= d) {
          low = mid;
        } else {
          high = mid;
        }
      }
      const start = sampleAt(samples, low);
      const end = sampleAt(samples, high);
      const span = (distances[high] ?? 0) - (distances[low] ?? 0);
      const t = span === 0 ? 0 : (d - (distances[low] ?? 0)) / span;
      return {
        x: start.x + (end.x - start.x) * t,
        y: start.y + (end.y - start.y) * t,
        headingLeft: end.x < start.x,
      };
    },
  };
}

function sampleSpline(points: readonly Point[]): Point[] {
  const samples: Point[] = [];
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = pointAt(points, i - 1);
    const p1 = pointAt(points, i);
    const p2 = pointAt(points, i + 1);
    const p3 = pointAt(points, i + 2);
    for (let s = 0; s < SAMPLES_PER_SEGMENT; s++) {
      samples.push(catmullRom(p0, p1, p2, p3, s / SAMPLES_PER_SEGMENT));
    }
  }
  samples.push(pointAt(points, points.length - 1));
  return samples;
}

/** The point at index i, repeating the first and last points past the ends. */
function pointAt(points: readonly Point[], i: number): Point {
  const clamped = Math.min(Math.max(i, 0), points.length - 1);
  const point = points[clamped];
  if (!point) {
    throw new RangeError('empty route');
  }
  return point;
}

function sampleAt(samples: readonly Point[], i: number): Point {
  return pointAt(samples, i);
}

function catmullRom(p0: Point, p1: Point, p2: Point, p3: Point, t: number): Point {
  const t2 = t * t;
  const t3 = t2 * t;
  const blend = (a: number, b: number, c: number, d: number) =>
    0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
  return { x: blend(p0.x, p1.x, p2.x, p3.x), y: blend(p0.y, p1.y, p2.y, p3.y) };
}

function distanceBetween(a: Point, b: Point): number {
  return Math.hypot(b.x - a.x, b.y - a.y);
}
