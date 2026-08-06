export interface ScalePhysics {
  scale: number;
  scaleV: number;
  /** Squash/stretch layered on top of `scale` -- positive stretches wide
   * and squashes tall, negative the reverse. Driven by how sharply
   * `scaleV` itself is changing, so it reacts to the growth/shrink
   * accelerating or braking rather than to the overall size overshoot. */
  deform: number;
  deformV: number;
}

/** Reads close to Button/Chip/IconButton's press-bounce (damping ratio
 * ~0.75) -- the overall size arrives with only a small overshoot. The
 * "blobby" feel comes from `deform` below, not from this bouncing more.
 * Used for both the pop-in (target 1) and shrink-out (target 0) so the
 * exit reads as the same springy material as the entrance, not a plain
 * linear collapse. */
export const POP_STIFFNESS = 300;
export const POP_DAMPING = 24;

/** Same constants Switch's thumb jello uses. */
export const DEFORM_STIFFNESS = 90;
export const DEFORM_DAMPING = 10;
export const DEFORM_FORCE = 0.05;
export const MAX_DEFORM = 0.18;

export const REST_EPSILON_SCALE = 0.004;
export const REST_EPSILON_VEL = 0.05;
export const REST_EPSILON_DEFORM = 0.003;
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

export function createScalePhysics(initial: number): ScalePhysics {
  return {
    scale: initial,
    scaleV: 0,
    deform: 0,
    deformV: 0,
  };
}
