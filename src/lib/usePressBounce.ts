import { useCallback, useLayoutEffect, useRef } from "react";
import type { ForwardedRef } from "react";
import {
  createPressPhysics,
  getSpringConstants,
  MAX_FRAME_DT,
  prefersReducedMotion,
  REST_EPSILON_SQUASH,
  REST_EPSILON_VEL,
  springStep,
} from "./pressPhysics";
import type { PressPhysics, SpringConstants } from "./pressPhysics";

export function usePressBounce<T extends HTMLElement>(
  forwardedRef: ForwardedRef<T>,
  disabled?: boolean,
  intensity = 1,
) {
  const elRef = useRef<T | null>(null);
  const physicsRef = useRef<PressPhysics>(createPressPhysics());
  const targetRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number | null>(null);

  const setRef = useCallback(
    (node: T | null) => {
      elRef.current = node;
      if (typeof forwardedRef === "function") {
        forwardedRef(node);
      } else if (forwardedRef) {
        forwardedRef.current = node;
      }
    },
    [forwardedRef],
  );

  const applyTransform = (el: T, squash: number, spring: SpringConstants) => {
    if (squash === 0) {
      el.style.transform = "";
      el.style.willChange = "";
      return;
    }
    el.style.willChange = "transform";
    const scaleY = 1 - squash * spring.squashDepth * intensity;
    const scaleX = 1 + squash * spring.bulgeDepth * intensity;
    el.style.transform = `scale(${scaleX}, ${scaleY})`;
  };

  const stopLoop = () => {
    if (rafRef.current != null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    lastTimeRef.current = null;
  };

  const tick = (now: number) => {
    const el = elRef.current;
    if (!el) {
      rafRef.current = null;
      return;
    }

    const last = lastTimeRef.current ?? now;
    const dt = Math.min((now - last) / 1000, MAX_FRAME_DT);
    lastTimeRef.current = now;

    const spring = getSpringConstants();
    const p = physicsRef.current;
    [p.squash, p.squashV] = springStep(
      p.squash,
      p.squashV,
      targetRef.current,
      spring.stiffness,
      spring.damping,
      dt,
    );

    const atRest =
      targetRef.current === 0 &&
      Math.abs(p.squash) < REST_EPSILON_SQUASH &&
      Math.abs(p.squashV) < REST_EPSILON_VEL;

    if (atRest) {
      p.squash = 0;
      p.squashV = 0;
      applyTransform(el, 0, spring);
      rafRef.current = null;
      lastTimeRef.current = null;
    } else {
      applyTransform(el, p.squash, spring);
      rafRef.current = requestAnimationFrame(tick);
    }
  };

  const startLoopIfNeeded = () => {
    if (rafRef.current == null) {
      lastTimeRef.current = null;
      rafRef.current = requestAnimationFrame(tick);
    }
  };

  const press = () => {
    if (disabled || prefersReducedMotion()) return;
    targetRef.current = 1;
    startLoopIfNeeded();
  };

  const release = () => {
    if (targetRef.current === 0) return;
    targetRef.current = 0;
    startLoopIfNeeded();
  };

  useLayoutEffect(() => stopLoop, []);

  return {
    ref: setRef,
    onPointerDown: press,
    onPointerUp: release,
    onPointerLeave: release,
    onPointerCancel: release,
  };
}
