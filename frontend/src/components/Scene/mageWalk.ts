import type { Route } from './route';

/** Height of the mage, in image pixels, at the bottom edge and at the tower. */
const NEAR_SIZE = 150;
const FAR_SIZE = 6;
const NEAR_Y = 941;
const FAR_Y = 334;

/** Walking speed in image pixels per second when the mage is nearest. */
const NEAR_SPEED = 70;
/** Seconds per walking frame. */
const FRAME_SECONDS = 0.16;
/** Distance over which the mage fades into the arch shadow. */
const FADE_DISTANCE = 45;
/** Seconds to wait inside the tower before walking in again. */
const REST_SECONDS = 4;

export const FRAME_COUNT = 4;

export interface WalkState {
  /** Distance walked along the route. */
  distance: number;
  /** Seconds left inside the tower; 0 while walking. */
  resting: number;
  /** Time spent walking, which drives the frame animation. */
  clock: number;
}

export interface MagePose {
  x: number;
  y: number;
  /** Height of the sprite in image pixels. */
  size: number;
  opacity: number;
  frame: number;
  /** Mirror the sprite when the path heads left. */
  flip: boolean;
}

export const START: WalkState = { distance: 0, resting: 0, clock: 0 };

/** The mage's height at a depth: smaller and smaller towards the tower. */
export function sizeAt(y: number): number {
  const nearness = Math.min(Math.max((y - FAR_Y) / (NEAR_Y - FAR_Y), 0), 1);
  return FAR_SIZE + (NEAR_SIZE - FAR_SIZE) * nearness ** 1.6;
}

/**
 * Advances the walk by `seconds`. Speed follows the sprite's size, so the
 * mage seems to keep the same pace as the path recedes.
 */
export function stepWalk(state: WalkState, seconds: number, route: Route): WalkState {
  if (state.resting > 0) {
    const resting = state.resting - seconds;
    return resting > 0 ? { ...state, resting } : START;
  }
  const size = sizeAt(route.at(state.distance).y);
  const speed = NEAR_SPEED * (0.2 + 0.8 * (size / NEAR_SIZE));
  const distance = state.distance + speed * seconds;
  if (distance >= route.length) {
    return { distance: route.length, resting: REST_SECONDS, clock: state.clock };
  }
  return { distance, resting: 0, clock: state.clock + seconds };
}

/** Where and how to draw the mage for a walk state. */
export function poseAt(state: WalkState, route: Route): MagePose {
  const position = route.at(state.distance);
  const remaining = route.length - state.distance;
  return {
    x: position.x,
    y: position.y,
    size: sizeAt(position.y),
    opacity: state.resting > 0 ? 0 : Math.min(remaining / FADE_DISTANCE, 1),
    frame: Math.floor(state.clock / FRAME_SECONDS) % FRAME_COUNT,
    flip: position.headingLeft,
  };
}
