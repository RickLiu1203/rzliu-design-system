import { forwardRef, memo, useLayoutEffect, useRef, useState } from "react";
import type { HTMLAttributes } from "react";
import { cx } from "../../lib/cx";
import { readCssNumber } from "../../lib/readCssNumber";
import {
  createWidthPhysics,
  MAX_FRAME_DT,
  prefersReducedMotion,
  REST_EPSILON_POS,
  REST_EPSILON_VEL,
  springStep,
  WIDTH_DAMPING,
  WIDTH_STIFFNESS,
} from "./progressBarPhysics";
import type { WidthPhysics } from "./progressBarPhysics";

export type ProgressBarSize = "sm" | "md" | "lg";

export interface ProgressBarProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  "children"
> {
  /** Current progress. Clamped to [0, max] before it's measured against
   * `max`, so an out-of-range value never overflows or reverses the fill. */
  value: number;
  /** Upper bound `value` is measured against. */
  max?: number;
  /** Track height, from the sm/md/lg scale. */
  size?: ProgressBarSize;
  /** Any CSS color -- a design token `var()` (including status tokens like
   * `var(--color-success)`/`var(--color-error)`, same as Sparkline's
   * `accent`) or a raw value. Defaults to `var(--color-solid)`, the same
   * neutral fill Tag's primary variant uses. */
  accent?: string;
  /** Renders the rounded percentage as tabular-nums text trailing the
   * track. */
  showValue?: boolean;
  /** Sweeps the fill in from 0 on mount, with a light spring bounce -- the
   * same kind of overshoot Switch's thumb and NavLinks' indicator use,
   * rather than a plain eased transition. Plays once per mount -- toggling
   * this later doesn't replay it. */
  animate?: boolean;
  /** Accessible name for the bar, e.g. "Upload progress". */
  "aria-label"?: string;
}

const TRACK_SIZE_CLASSES: Record<ProgressBarSize, string> = {
  sm: "h-4",
  md: "h-5",
  lg: "h-6",
};

const VALUE_TEXT_CLASSES: Record<ProgressBarSize, string> = {
  sm: "min-w-10 text-xs",
  md: "min-w-10 text-sm",
  lg: "min-w-12 text-base",
};

export const ProgressBar = memo(
  forwardRef<HTMLDivElement, ProgressBarProps>(function ProgressBar(
    {
      value,
      max = 100,
      size = "md",
      accent = "var(--color-solid)",
      showValue = false,
      animate = false,
      className,
      "aria-label": ariaLabel,
      ...props
    },
    ref,
  ) {
    const clamped = Math.min(Math.max(value, 0), max);
    const ratio = max > 0 ? clamped / max : 0;
    const percent = Math.round(ratio * 100);
    const target = ratio * 100;

    const targetRef = useRef(target);
    targetRef.current = target;

    const fillRef = useRef<HTMLDivElement>(null);
    const rafRef = useRef<number | null>(null);
    const lastTimeRef = useRef<number | null>(null);
    const physicsRef = useRef<WidthPhysics>(createWidthPhysics());
    const shouldBounceRef = useRef(animate && !prefersReducedMotion());
    const [isBouncing, setIsBouncing] = useState(shouldBounceRef.current);

    const applyClip = (el: HTMLDivElement, width: number) => {
      el.style.clipPath = `inset(0 ${100 - width}% 0 0 round calc(infinity * 1px))`;
    };

    useLayoutEffect(() => {
      const el = fillRef.current;
      if (!el || !shouldBounceRef.current) return;

      physicsRef.current = createWidthPhysics();
      applyClip(el, 0);

      const tick = (now: number) => {
        const last = lastTimeRef.current ?? now;
        const dt = Math.min((now - last) / 1000, MAX_FRAME_DT);
        lastTimeRef.current = now;

        const p = physicsRef.current;
        const t = targetRef.current;

        [p.width, p.widthV] = springStep(
          p.width,
          p.widthV,
          t,
          WIDTH_STIFFNESS,
          WIDTH_DAMPING,
          dt,
        );
        applyClip(el, p.width);

        const atRest =
          Math.abs(t - p.width) < REST_EPSILON_POS &&
          Math.abs(p.widthV) < REST_EPSILON_VEL;

        if (atRest) {
          applyClip(el, t);
          rafRef.current = null;
          lastTimeRef.current = null;
          setIsBouncing(false);
        } else {
          rafRef.current = requestAnimationFrame(tick);
        }
      };

      const startDelay = readCssNumber("--transition-duration-rapid", 150);
      const timeoutId = window.setTimeout(() => {
        rafRef.current = requestAnimationFrame(tick);
      }, startDelay);

      return () => {
        window.clearTimeout(timeoutId);
        if (rafRef.current != null) cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
        lastTimeRef.current = null;
      };
    }, []);

    return (
      <div className={cx("flex items-center gap-2", className)}>
        <div
          ref={ref}
          role="progressbar"
          aria-valuenow={clamped}
          aria-valuemin={0}
          aria-valuemax={max}
          aria-label={ariaLabel}
          className={cx(
            "min-w-0 flex-1 overflow-hidden rounded-full bg-control-border",
            TRACK_SIZE_CLASSES[size],
          )}
          {...props}
        >
          <div
            ref={fillRef}
            className={cx(
              "h-full w-full",
              !isBouncing &&
                "transition-[clip-path] duration-rapid ease-standard motion-reduce:transition-none",
            )}
            style={{
              clipPath: isBouncing
                ? undefined
                : `inset(0 ${100 - target}% 0 0 round calc(infinity * 1px))`,
              backgroundColor: accent,
            }}
          />
        </div>
        {showValue && (
          <span
            className={cx(
              "tabular-nums text-foreground-medium",
              VALUE_TEXT_CLASSES[size],
            )}
          >
            {percent}%
          </span>
        )}
      </div>
    );
  }),
);

ProgressBar.displayName = "ProgressBar";
