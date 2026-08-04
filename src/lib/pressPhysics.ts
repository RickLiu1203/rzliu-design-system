export interface PressPhysics {
  /** 0 at rest, springs toward 1 while held down and back to 0 on release.
   * Drives both the compression and the bulge, so the two axes always move
   * in lockstep like a single squeezed blob rather than two independent
   * animations. */
  squash: number;
  squashV: number;
}

export const PRESS_STIFFNESS = 300;
export const PRESS_DAMPING = 26;
export const SQUASH_DEPTH = 0.03;
export const BULGE_DEPTH = 0.055;
export const REST_EPSILON_SQUASH = 0.001;
export const REST_EPSILON_VEL = 0.02;
export const MAX_FRAME_DT = 0.032;

export function springStep(
  value: number,
  velocity: number,
  target: number,
  stiffness: number,
  damping: number,
  dt: number,
): [number, number] {
  const accel = stiffness * (target - value) - damping * velocity;
  const nextVelocity = velocity + accel * dt;
  const nextValue = value + nextVelocity * dt;
  return [nextValue, nextVelocity];
}

export function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
  );
}

export function createPressPhysics(): PressPhysics {
  return { squash: 0, squashV: 0 };
}
