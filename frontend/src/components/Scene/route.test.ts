import { buildRoute, PATH_POINTS } from './route';

describe('buildRoute', () => {
  const straight = buildRoute([
    { x: 0, y: 0 },
    { x: 100, y: 0 },
  ]);

  it('measures its length', () => {
    expect(straight.length).toBeCloseTo(100);
  });

  it('starts and ends at the first and last points', () => {
    expect(straight.at(0)).toMatchObject({ x: 0, y: 0 });
    expect(straight.at(straight.length)).toMatchObject({ x: 100, y: 0 });
  });

  it('clamps distances outside the route', () => {
    expect(straight.at(-10)).toMatchObject({ x: 0, y: 0 });
    expect(straight.at(500).x).toBeCloseTo(100);
  });

  it('interpolates along the way', () => {
    expect(straight.at(25).x).toBeCloseTo(25);
  });

  it('reports the heading', () => {
    const leftward = buildRoute([
      { x: 100, y: 0 },
      { x: 0, y: 0 },
    ]);
    expect(leftward.at(50).headingLeft).toBe(true);
    expect(straight.at(50).headingLeft).toBe(false);
  });

  it('refuses a route without two points', () => {
    expect(() => buildRoute([{ x: 0, y: 0 }])).toThrow(RangeError);
  });
});

describe('the landscape path', () => {
  const route = buildRoute(PATH_POINTS);

  it('starts below the picture and ends at the tower arch', () => {
    expect(route.at(0).y).toBeGreaterThan(941);
    expect(route.at(route.length)).toMatchObject({ x: 733, y: 334 });
  });

  it('only climbs overall, from the field to the tower', () => {
    expect(route.at(route.length / 2).y).toBeLessThan(route.at(0).y);
    expect(route.at(route.length).y).toBeLessThan(route.at(route.length / 2).y);
  });
});
