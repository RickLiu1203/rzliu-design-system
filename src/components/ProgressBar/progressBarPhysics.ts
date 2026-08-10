export interface WidthPhysics {
  width: number;
  widthV: number;
}

export const WIDTH_STIFFNESS = 260;
export const WIDTH_DAMPING = 20;
export const REST_EPSILON_POS = 0.15;
export const REST_EPSILON_VEL = 0.5;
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

export function createWidthPhysics(): WidthPhysics {
  return { width: 0, widthV: 0 };
}
