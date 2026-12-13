import { useEffect, useRef } from 'react';
import frame1 from '../../assets/scene/mage-walk-01.webp';
import frame2 from '../../assets/scene/mage-walk-02.webp';
import frame3 from '../../assets/scene/mage-walk-03.webp';
import frame4 from '../../assets/scene/mage-walk-04.webp';
import { poseAt, START, stepWalk, type WalkState } from './mageWalk';
import { buildRoute, PATH_POINTS } from './route';

const FRAMES = [frame1, frame2, frame3, frame4];
const ROUTE = buildRoute(PATH_POINTS);
/** Longest step per animation frame, so a background tab does not jump ahead. */
const MAX_STEP_SECONDS = 0.1;

/**
 * The mage walking the valley path towards the tower. The walk lives in a
 * ref and is drawn by setting attributes, so animating does not re-render
 * React, and it keeps its place when the theme changes.
 */
export function MageWalker({ paused }: { paused: boolean }) {
  const groupRef = useRef<SVGGElement>(null);
  const imageRef = useRef<SVGImageElement>(null);
  const walk = useRef<WalkState>(START);

  useEffect(() => {
    draw(groupRef.current, imageRef.current, walk.current);
    if (paused) {
      return;
    }
    let previous: number | null = null;
    let request = requestAnimationFrame(function tick(now) {
      const seconds = previous === null ? 0 : Math.min((now - previous) / 1000, MAX_STEP_SECONDS);
      previous = now;
      walk.current = stepWalk(walk.current, seconds, ROUTE);
      draw(groupRef.current, imageRef.current, walk.current);
      request = requestAnimationFrame(tick);
    });
    return () => {
      cancelAnimationFrame(request);
    };
  }, [paused]);

  return (
    <g ref={groupRef} data-testid="mage">
      <image ref={imageRef} href={FRAMES[0]} width="1" height="1" />
    </g>
  );
}

/** The sprite's feet sit at the bottom centre of its 200 × 200 canvas. */
function draw(group: SVGGElement | null, image: SVGImageElement | null, state: WalkState) {
  if (!group || !image) {
    return;
  }
  const pose = poseAt(state, ROUTE);
  const mirror = pose.flip ? -1 : 1;
  group.setAttribute(
    'transform',
    `translate(${pose.x.toFixed(1)} ${pose.y.toFixed(1)}) scale(${(mirror * pose.size).toFixed(2)} ${pose.size.toFixed(2)})`,
  );
  group.setAttribute('opacity', pose.opacity.toFixed(2));
  image.setAttribute('x', '-0.5');
  image.setAttribute('y', '-0.98');
  image.setAttribute('href', FRAMES[pose.frame] ?? frame1);
}
