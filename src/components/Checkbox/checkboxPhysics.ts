export interface IconPhysics {
  scale: number;
  scaleV: number;
}

export const SCALE_STIFFNESS = 380;
export const SCALE_DAMPING = 28;
export const REST_EPSILON_SCALE = 0.002;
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

export function createIconPhysics(): IconPhysics {
  return { scale: 0, scaleV: 0 };
}
