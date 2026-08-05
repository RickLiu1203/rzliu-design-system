export interface SlidePhysics {
  x: number;
  xV: number;
}

/** Slightly overdamped (ratio just above 1) so it never overshoots -- unlike
 * Switch/Button's elastic bounce, a full grid swapping content reads as a
 * broken transition if it oscillates. Low stiffness keeps the glide slow
 * and soft rather than a snap to rest. */
export const POSITION_STIFFNESS = 80;
export const POSITION_DAMPING = 22;
export const SLIDE_DEPTH = 8;
/** How much the incoming grid dips in opacity at full offset -- paired with
 * the position spring so the swap reads as content arriving, not just a
 * static block sliding sideways. Needs to be well above the position
 * offset's visual weight to read at all, since the grid sits on a
 * same-color background where a subtle fade is nearly invisible. */
export const OPACITY_DIP = 0.7;
/** Overdamped springs creep asymptotically toward rest -- these are tight
 * enough that the final jump (position snaps to 0 the instant the loop
 * exits) stays sub-pixel and unnoticeable, rather than cutting the tail
 * short and leaving a visible remainder to snap away. */
export const REST_EPSILON_POS = 0.3;
export const REST_EPSILON_VEL = 1.2;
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

export function createSlidePhysics(): SlidePhysics {
  return { x: 0, xV: 0 };
}
