export interface PressPhysics {
  /** 0 at rest, springs toward 1 while held down and back to 0 on release.
   * Drives both the compression and the bulge, so the two axes always move
   * in lockstep like a single squeezed blob rather than two independent
   * animations. */
  squash: number;
  squashV: number;
}

export interface SpringConstants {
  stiffness: number;
  damping: number;
  squashDepth: number;
  bulgeDepth: number;
}

const SPRING_FALLBACKS: SpringConstants = {
  stiffness: 300,
  damping: 26,
  squashDepth: 0.03,
  bulgeDepth: 0.055,
};

export const REST_EPSILON_SQUASH = 0.001;
export const REST_EPSILON_VEL = 0.02;
export const MAX_FRAME_DT = 0.032;

let cachedSpringConstants: SpringConstants | null = null;

function readCssNumber(name: string, fallback: number): number {
  const raw = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  const value = parseFloat(raw);
  return Number.isNaN(value) ? fallback : value;
}

export function getSpringConstants(): SpringConstants {
  if (cachedSpringConstants) return cachedSpringConstants;
  if (typeof document === "undefined") return SPRING_FALLBACKS;
  cachedSpringConstants = {
    stiffness: readCssNumber("--spring-press-stiffness", SPRING_FALLBACKS.stiffness),
    damping: readCssNumber("--spring-press-damping", SPRING_FALLBACKS.damping),
    squashDepth: readCssNumber("--spring-press-squash-depth", SPRING_FALLBACKS.squashDepth),
    bulgeDepth: readCssNumber("--spring-press-bulge-depth", SPRING_FALLBACKS.bulgeDepth),
  };
  return cachedSpringConstants;
}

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
