export const VELOCITY_SLOW = 20; // px/s
export const VELOCITY_NORMAL = 40; // px/s
export const VELOCITY_FAST = 80; // px/s

export const EDGE_FADE_WIDTH_SM = 5; // % of track width, per edge
export const EDGE_FADE_WIDTH_MD = 10; // % of track width, per edge
export const EDGE_FADE_WIDTH_LG = 16; // % of track width, per edge

export function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
  );
}
