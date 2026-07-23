export interface IndicatorTarget {
  top: number;
  left: number;
  width: number;
  height: number;
}

export interface IndicatorPhysics {
  top: number;
  topV: number;
  left: number;
  leftV: number;
  width: number;
  widthV: number;
  height: number;
  heightV: number;
  /** Along-axis jello deformation -- positive stretches (elongates),
   * negative squashes (compresses). Continuously driven by how fast the
   * indicator's speed is changing, so it reacts to every acceleration and
   * deceleration, not just the moment it arrives. */
  deform: number;
  deformV: number;
  /** Speed (px/s) from the previous frame, used to get the instantaneous
   * rate of change of speed that drives `deform`. */
  prevSpeed: number;
  /** +1 when travelling toward higher left/top, -1 toward lower. Deform
   * scales pivot from the leading edge so only the trailing edge -- the
   * opposite end from wherever the indicator is stopping -- visibly moves. */
  travelDirection: 1 | -1;
}

export const POSITION_STIFFNESS = 210;
export const POSITION_DAMPING = 26;
export const SIZE_STIFFNESS = 210;
export const SIZE_DAMPING = 30;
export const DEFORM_STIFFNESS = 80;
export const DEFORM_DAMPING = 14;
/** How strongly speeding up drives a stretch. Kept gentler than the
 * deceleration gain so launching off a link doesn't overpower arriving. */
export const DEFORM_FORCE_ACCEL = 0.003;
/** How strongly slowing down drives a squash -- boosted well above the
 * accel gain since this spring's approach is a smooth, gradual brake
 * rather than a sudden stop, so the squash needs the extra push to read. */
export const DEFORM_FORCE_DECEL = 0.009;
export const MAX_STRETCH = 0.14;
export const MAX_SQUASH = 0.3;
/** Deformation weight along the indicator's direction of travel vs. across
 * it -- kept asymmetric so the indicator squishes/stretches mainly along
 * its own motion axis (which flips with orientation) rather than jiggling
 * on the cross axis too. */
export const ALONG_DEFORM_WEIGHT = 0.2;
export const PERP_DEFORM_WEIGHT = 0.1;
export const REST_EPSILON_POS = 0.1;
export const REST_EPSILON_VEL = 0.4;
export const REST_EPSILON_DEFORM = 0.002;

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

export function createIndicatorPhysics(): IndicatorPhysics {
  return {
    top: 0,
    topV: 0,
    left: 0,
    leftV: 0,
    width: 0,
    widthV: 0,
    height: 0,
    heightV: 0,
    deform: 0,
    deformV: 0,
    prevSpeed: 0,
    travelDirection: 1,
  };
}
