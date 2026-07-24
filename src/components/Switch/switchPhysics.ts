export interface ThumbPhysics {
  x: number;
  xV: number;
  /** Along-axis jello deformation -- positive stretches (elongates),
   * negative squashes (compresses). Continuously driven by how fast the
   * thumb's speed is changing, so it reacts to every acceleration and
   * deceleration, not just the moment it arrives. */
  deform: number;
  deformV: number;
  /** Speed (px/s) from the previous frame, used to get the instantaneous
   * rate of change of speed that drives `deform`. */
  prevSpeed: number;
  /** +1 when travelling toward the on position, -1 toward off. Deform
   * scales pivot from the leading edge so only the trailing edge -- the
   * opposite end from wherever the thumb is stopping -- visibly moves. */
  travelDirection: 1 | -1;
}

export const POSITION_STIFFNESS = 320;
export const POSITION_DAMPING = 22;
export const DEFORM_STIFFNESS = 90;
export const DEFORM_DAMPING = 12;
/** How strongly speeding up drives a stretch. Kept gentler than the
 * deceleration gain so launching off the resting edge doesn't overpower
 * arriving. */
export const DEFORM_FORCE_ACCEL = 0.02;
/** How strongly slowing down drives a squash -- boosted well above the
 * accel gain since the position spring's approach is a smooth, gradual
 * brake rather than a sudden stop, so the squash needs the extra push to
 * read over such a short track. */
export const DEFORM_FORCE_DECEL = 0.035;
export const MAX_STRETCH = 0.35;
export const MAX_SQUASH = 0.28;
/** Deformation weight along the thumb's direction of travel vs. across it
 * -- kept asymmetric so the thumb squishes/stretches mainly along its own
 * motion axis rather than jiggling vertically too. */
export const ALONG_DEFORM_WEIGHT = 0.6;
export const PERP_DEFORM_WEIGHT = 0.4;
export const REST_EPSILON_POS = 0.1;
export const REST_EPSILON_VEL = 0.4;
export const REST_EPSILON_DEFORM = 0.002;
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

export function createThumbPhysics(): ThumbPhysics {
  return {
    x: 0,
    xV: 0,
    deform: 0,
    deformV: 0,
    prevSpeed: 0,
    travelDirection: 1,
  };
}
