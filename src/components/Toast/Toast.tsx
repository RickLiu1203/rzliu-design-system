import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { FocusEvent, ReactNode } from "react";
import { AlertCircle, CheckCircle2, X } from "lucide-react";
import { cx } from "../../lib/cx";
import { Button } from "../Button/Button";
import {
  createScalePhysics,
  DEFORM_DAMPING,
  DEFORM_FORCE,
  DEFORM_STIFFNESS,
  MAX_DEFORM,
  MAX_FRAME_DT,
  POP_DAMPING,
  POP_STIFFNESS,
  prefersReducedMotion,
  REST_EPSILON_DEFORM,
  REST_EPSILON_SCALE,
  REST_EPSILON_VEL,
  springStep,
} from "./toastPhysics";
import type { ScalePhysics } from "./toastPhysics";
import type {
  ToastSize,
  ToastVariant,
  ToastAction,
  ToastPosition,
} from "../../lib/toastStore";
import { readCssNumber } from "../../lib/readCssNumber";

export interface ToastProps {
  variant: ToastVariant;
  message: ReactNode;
  /** Icon rendered before the message. Defaults to a checkmark for
   * `success` and an exclamation circle for `error` -- `default` has no
   * icon unless one is passed explicitly. */
  leadingIcon?: ReactNode;
  /** Fixed card width -- text wraps within it rather than growing the
   * toast. sm = 320px, md = 384px, lg = 448px. */
  size?: ToastSize;
  /** Secondary action rendered below the message (e.g. "Undo"). Clicking
   * it fires `action.onClick`, then dismisses the toast. */
  action?: ToastAction;
  /** Which edge of the viewport the toast stack is anchored to -- sets the
   * pop/shrink transform origin so it grows and collapses toward that edge,
   * the same way Popover's transform origin follows its placement/align.
   * Defaults to "right". */
  position?: ToastPosition;
  /** Total toasts currently mounted in the stack -- set by the Toaster.
   * Internal; not part of the public API. Distinguishes the stack growing
   * (a sibling mounting at full height with no grow-in transition, which
   * needs the position correction below) from the stack shrinking (a
   * sibling collapsing via its own CSS transition, which has already
   * reflowed everyone smoothly on its own). */
  stackSize?: number;
  /** Milliseconds before the toast auto-dismisses. */
  duration: number;
  /** Set by the Toaster when the max-visible cap evicts this toast --
   * plays the same exit animation as a manual/timed dismiss instead of the
   * toast just disappearing. */
  forceExit?: boolean;
  /** Fires after the exit animation finishes -- remove the toast from
   * whatever list is rendering it at that point. */
  onDismiss: () => void;
}

const DEFAULT_VARIANT_ICON: Record<ToastVariant, ReactNode> = {
  default: null,
  success: <CheckCircle2 />,
  error: <AlertCircle />,
};

const VARIANT_ICON_CLASSES: Record<ToastVariant, string> = {
  default: "text-foreground-high",
  success: "text-success",
  error: "text-error",
};

const VARIANT_ROLE: Record<ToastVariant, "status" | "alert"> = {
  default: "status",
  success: "status",
  error: "alert",
};

const SIZE_CLASSES: Record<ToastSize, string> = {
  sm: "w-xs",
  md: "w-sm",
  lg: "w-md",
};

const POSITION_ORIGIN_CLASSES: Record<ToastPosition, string> = {
  left: "origin-top-left",
  center: "origin-top",
  right: "origin-top-right",
};

export function Toast({
  variant,
  message,
  leadingIcon,
  size = "md",
  action,
  duration,
  forceExit = false,
  position = "right",
  stackSize,
  onDismiss,
}: ToastProps) {
  const [isExiting, setIsExiting] = useState(false);

  const rootRef = useRef<HTMLDivElement>(null);
  const prevTopRef = useRef<number | null>(null);
  const prevStackSizeRef = useRef<number | null>(null);

  useLayoutEffect(() => {
    const node = rootRef.current;
    if (!node) return;
    const prevTop = prevTopRef.current;
    const nextTop = node.offsetTop;
    const prevStackSize = prevStackSizeRef.current;
    const isShrinking =
      prevStackSize != null && stackSize != null && stackSize < prevStackSize;

    if (prevTop !== null && !isShrinking) {
      const deltaY = prevTop - nextTop;
      if (deltaY !== 0) {
        node.style.transition = "none";
        node.style.transform = `translateY(${deltaY}px)`;
        node.getBoundingClientRect();
        requestAnimationFrame(() => {
          node.style.transition =
            "transform var(--transition-duration-rapid) var(--ease-standard)";
          node.style.transform = "";
        });
      }
    }

    prevTopRef.current = nextTop;
    prevStackSizeRef.current = stackSize ?? null;
  });

  const cardRef = useRef<HTMLDivElement>(null);
  const physicsRef = useRef<ScalePhysics>(createScalePhysics(0));
  const scaleTargetRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number | null>(null);
  const onDismissRef = useRef(onDismiss);
  onDismissRef.current = onDismiss;

  const applyScale = (el: HTMLDivElement, scale: number, deform: number) => {
    const clampedScale = Math.max(0, scale);
    const d = Math.max(-MAX_DEFORM, Math.min(MAX_DEFORM, deform));
    const scaleX = clampedScale * (1 + d);
    const scaleY = clampedScale * (1 - d);
    el.style.transform = `scale(${scaleX}, ${scaleY})`;
    el.style.opacity = String(Math.min(1, clampedScale));
  };

  const stopScaleLoop = () => {
    if (rafRef.current != null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    lastTimeRef.current = null;
  };

  const tickScale = (now: number) => {
    const el = cardRef.current;
    if (!el) {
      rafRef.current = null;
      return;
    }

    const last = lastTimeRef.current ?? now;
    const dt = Math.min((now - last) / 1000, MAX_FRAME_DT);
    lastTimeRef.current = now;

    const target = scaleTargetRef.current;

    const p = physicsRef.current;
    const prevScaleV = p.scaleV;
    [p.scale, p.scaleV] = springStep(p.scale, p.scaleV, target, POP_STIFFNESS, POP_DAMPING, dt);

    const scaleAccel = dt > 0 ? (p.scaleV - prevScaleV) / dt : 0;
    const deformAccel =
      -DEFORM_STIFFNESS * p.deform - DEFORM_DAMPING * p.deformV + DEFORM_FORCE * scaleAccel;
    p.deformV += deformAccel * dt;
    p.deform += p.deformV * dt;

    const atRest =
      Math.abs(target - p.scale) < REST_EPSILON_SCALE &&
      Math.abs(p.scaleV) < REST_EPSILON_VEL &&
      Math.abs(p.deform) < REST_EPSILON_DEFORM &&
      Math.abs(p.deformV) < REST_EPSILON_DEFORM * 10;

    if (atRest) {
      p.scale = target;
      p.scaleV = 0;
      p.deform = 0;
      p.deformV = 0;
      applyScale(el, target, 0);
      rafRef.current = null;
      lastTimeRef.current = null;
    } else {
      applyScale(el, p.scale, p.deform);
      rafRef.current = requestAnimationFrame(tickScale);
    }
  };

  const startScaleLoop = () => {
    if (rafRef.current == null) {
      lastTimeRef.current = null;
      rafRef.current = requestAnimationFrame(tickScale);
    }
  };

  useLayoutEffect(() => {
    const el = cardRef.current;
    if (!el) return;

    if (forceExit) {
      applyScale(el, 0, 0);
      onDismissRef.current();
      return;
    }

    if (prefersReducedMotion()) {
      physicsRef.current = createScalePhysics(1);
      scaleTargetRef.current = 1;
      applyScale(el, 1, 0);
      return;
    }

    physicsRef.current = createScalePhysics(0);
    scaleTargetRef.current = 1;
    applyScale(el, 0, 0);
    startScaleLoop();

    return stopScaleLoop;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!isExiting) return;
    const el = cardRef.current;
    if (!el) return;

    if (prefersReducedMotion()) {
      applyScale(el, 0, 0);
      onDismissRef.current();
      return;
    }

    scaleTargetRef.current = 0;
    startScaleLoop();

    const timeout = setTimeout(
      () => onDismissRef.current(),
      readCssNumber("--transition-duration-rapid", 150),
    );
    return () => clearTimeout(timeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isExiting]);

  const timeoutRef = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );
  const remainingRef = useRef(duration);
  const startedAtRef = useRef(0);
  const isPausedRef = useRef(false);

  const startTimer = (ms: number) => {
    if (!Number.isFinite(ms)) return;
    startedAtRef.current = Date.now();
    timeoutRef.current = setTimeout(() => setIsExiting(true), ms);
  };

  useEffect(() => {
    remainingRef.current = duration;
    isPausedRef.current = false;
    startTimer(duration);
    return () => clearTimeout(timeoutRef.current);
  }, [duration]);

  const pauseTimer = () => {
    if (!Number.isFinite(duration) || isExiting || isPausedRef.current) return;
    isPausedRef.current = true;
    clearTimeout(timeoutRef.current);
    const elapsed = Date.now() - startedAtRef.current;
    remainingRef.current = Math.max(remainingRef.current - elapsed, 0);
  };

  const resumeTimer = () => {
    if (!Number.isFinite(duration) || isExiting || !isPausedRef.current) return;
    isPausedRef.current = false;
    startTimer(remainingRef.current);
  };

  const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      resumeTimer();
    }
  };

  useEffect(() => {
    if (forceExit) setIsExiting(true);
  }, [forceExit]);

  const handleActionClick = () => {
    if (isExiting) return;
    action?.onClick();
    setIsExiting(true);
  };

  const icon = leadingIcon ?? DEFAULT_VARIANT_ICON[variant];

  return (
    <div ref={rootRef}>
      <div
        className={cx(
          "grid transition-[grid-template-rows] duration-rapid ease-in-out",
          isExiting ? "grid-rows-[0fr] overflow-hidden" : "grid-rows-[1fr]",
        )}
      >
        <div className="min-h-0">
          <div
            ref={cardRef}
            role={VARIANT_ROLE[variant]}
            aria-live={variant === "error" ? "assertive" : "polite"}
            onMouseEnter={pauseTimer}
            onMouseLeave={resumeTimer}
            onFocus={pauseTimer}
            onBlur={handleBlur}
            className={cx(
              isExiting && "pointer-events-none",
              POSITION_ORIGIN_CLASSES[position],
              "flex flex-col gap-3 rounded-panel border border-border bg-raised p-4",
              SIZE_CLASSES[size],
            )}
          >
            <div className="flex items-start gap-3.5">
              {icon && (
                <span
                  className={cx(
                    "mt-0.5 shrink-0 [&_svg]:size-icon-md",
                    VARIANT_ICON_CLASSES[variant],
                  )}
                >
                  {icon}
                </span>
              )}
              <p className="min-w-0 flex-1 text-sm text-foreground-high">
                {message}
              </p>
              <button
                type="button"
                aria-label="Dismiss notification"
                onClick={() => setIsExiting(true)}
                className={cx(
                  "mt-0.5 shrink-0 rounded-chip-inset text-foreground-medium opacity-70 transition-opacity duration-rapid ease-standard hover:text-foreground-high hover:opacity-100",
                  "outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-raised",
                  "[&_svg]:size-icon-lg",
                )}
              >
                <X />
              </button>
            </div>
            {action && (
              <Button
                variant="secondary"
                size="xs"
                className="self-start"
                onClick={handleActionClick}
              >
                {action.label}
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
