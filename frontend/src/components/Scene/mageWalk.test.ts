import { FRAME_COUNT, poseAt, sizeAt, START, stepWalk, type WalkState } from './mageWalk';
import { buildRoute } from './route';

const route = buildRoute([
  { x: 0, y: 941 },
  { x: 0, y: 334 },
]);

function walk(state: WalkState, seconds: number, step = 0.05): WalkState {
  let current = state;
  for (let t = 0; t < seconds; t += step) {
    current = stepWalk(current, step, route);
  }
  return current;
}

describe('sizeAt', () => {
  it('shrinks the mage towards the tower', () => {
    expect(sizeAt(941)).toBeCloseTo(150);
    expect(sizeAt(334)).toBeCloseTo(6);
    expect(sizeAt(600)).toBeLessThan(sizeAt(800));
  });

  it('clamps outside the path', () => {
    expect(sizeAt(2000)).toBeCloseTo(150);
    expect(sizeAt(0)).toBeCloseTo(6);
  });
});

describe('stepWalk', () => {
  it('moves along the route', () => {
    const next = stepWalk(START, 1, route);
    expect(next.distance).toBeGreaterThan(0);
    expect(next.clock).toBe(1);
  });

  it('slows down as the path recedes', () => {
    const near = stepWalk(START, 0.1, route).distance;
    const farStart = { ...START, distance: route.length - 100 };
    const far = stepWalk(farStart, 0.1, route).distance - farStart.distance;
    expect(far).toBeLessThan(near);
  });

  it('rests in the tower, then walks in again', () => {
    const arrived = stepWalk({ ...START, distance: route.length - 0.01 }, 1, route);
    expect(arrived.resting).toBeGreaterThan(0);

    const rested = walk(arrived, 5);
    expect(rested.distance).toBeLessThan(route.length);
    expect(rested.resting).toBe(0);
  });
});

describe('poseAt', () => {
  it('draws the mage large and opaque at the start', () => {
    expect(poseAt(START, route)).toMatchObject({ x: 0, y: 941, opacity: 1, frame: 0, flip: false });
    expect(poseAt(START, route).size).toBeCloseTo(150);
  });

  it('fades out at the arch and is hidden while resting', () => {
    expect(poseAt({ ...START, distance: route.length - 10 }, route).opacity).toBeLessThan(1);
    expect(poseAt({ ...START, distance: route.length, resting: 2 }, route).opacity).toBe(0);
  });

  it('cycles through the walking frames', () => {
    const frames = new Set(
      [0, 0.2, 0.4, 0.6, 0.8].map((clock) => poseAt({ ...START, clock }, route).frame),
    );
    expect(frames.size).toBe(FRAME_COUNT);
  });
});
