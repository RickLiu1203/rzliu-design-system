import { forwardRef, useId, useLayoutEffect, useRef, useState } from "react";
import type { ChangeEvent, InputHTMLAttributes, ReactNode } from "react";
import { cx } from "../../lib/cx";
import {
  createDotPhysics,
  MAX_FRAME_DT,
  prefersReducedMotion,
  REST_EPSILON_SCALE,
  REST_EPSILON_VEL,
  SCALE_DAMPING,
  SCALE_STIFFNESS,
  springStep,
} from "./radioPhysics";
import type { DotPhysics } from "./radioPhysics";

export type RadioSize = "sm" | "md" | "lg";

export interface RadioProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "size" | "type"
> {
  /** Ring/dot scale and label text size, proportioned against the switch
   * thumb sizes. */
  size?: RadioSize;
  /** Text rendered beside the radio, linked via `htmlFor`/`id`. */
  label?: ReactNode;
  /** Applied to the outer wrapper, not the native `<input>`. */
  className?: string;
}

const RING_SIZE_CLASSES: Record<RadioSize, string> = {
  sm: "size-4",
  md: "size-5",
  lg: "size-6",
};

const DOT_SIZE_CLASSES: Record<RadioSize, string> = {
  sm: "size-1.5",
  md: "size-2",
  lg: "size-2.5",
};

const LABEL_TEXT_CLASSES: Record<RadioSize, string> = {
  sm: "text-sm",
  md: "text-base",
  lg: "text-lg",
};

export const Radio = forwardRef<HTMLInputElement, RadioProps>(function Radio(
  {
    size = "md",
    label,
    disabled,
    className,
    id,
    checked,
    defaultChecked,
    onChange,
    ...props
  },
  ref,
) {
  const generatedId = useId();
  const radioId = id ?? generatedId;

  const isControlled = checked !== undefined;
  const [uncontrolledChecked, setUncontrolledChecked] = useState(
    defaultChecked ?? false,
  );
  const isChecked = isControlled ? checked : uncontrolledChecked;

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    if (!isControlled) {
      setUncontrolledChecked(event.target.checked);
    }
    onChange?.(event);
  };

  const dotRef = useRef<HTMLSpanElement>(null);
  const hasPositionedRef = useRef(false);
  const targetRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number | null>(null);
  const physicsRef = useRef<DotPhysics>(createDotPhysics());

  const applyScale = (el: HTMLSpanElement, scale: number) => {
    el.style.transform = `scale(${Math.max(0, scale)})`;
  };

  const stopLoop = () => {
    if (rafRef.current != null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    lastTimeRef.current = null;
  };

  const tick = (now: number) => {
    const dotEl = dotRef.current;
    if (!dotEl) {
      rafRef.current = null;
      return;
    }

    const last = lastTimeRef.current ?? now;
    const dt = Math.min((now - last) / 1000, MAX_FRAME_DT);
    lastTimeRef.current = now;

    const p = physicsRef.current;
    const target = targetRef.current;

    [p.scale, p.scaleV] = springStep(
      p.scale,
      p.scaleV,
      target,
      SCALE_STIFFNESS,
      SCALE_DAMPING,
      dt,
    );

    applyScale(dotEl, p.scale);

    const atRest =
      Math.abs(target - p.scale) < REST_EPSILON_SCALE &&
      Math.abs(p.scaleV) < REST_EPSILON_VEL;

    if (atRest) {
      applyScale(dotEl, target);
      rafRef.current = null;
      lastTimeRef.current = null;
    } else {
      rafRef.current = requestAnimationFrame(tick);
    }
  };

  const startLoopIfNeeded = () => {
    if (rafRef.current == null) {
      lastTimeRef.current = null;
      rafRef.current = requestAnimationFrame(tick);
    }
  };

  const sync = () => {
    const dotEl = dotRef.current;
    if (!dotEl) return;

    const nextTarget = isChecked ? 1 : 0;
    const prevTarget = targetRef.current;
    targetRef.current = nextTarget;

    const isFirst = !hasPositionedRef.current;
    hasPositionedRef.current = true;

    if (isFirst || prefersReducedMotion()) {
      stopLoop();
      physicsRef.current = createDotPhysics();
      physicsRef.current.scale = nextTarget;
      applyScale(dotEl, nextTarget);
      return;
    }

    if (nextTarget !== prevTarget) {
      startLoopIfNeeded();
    }
  };

  const syncRef = useRef(sync);
  syncRef.current = sync;

  useLayoutEffect(() => {
    syncRef.current();
  }, [isChecked]);

  useLayoutEffect(() => stopLoop, []);

  return (
    <div className={cx("inline-flex items-center gap-2", className)}>
      <span
        className={cx("relative inline-flex shrink-0", RING_SIZE_CLASSES[size])}
      >
        <input
          ref={ref}
          id={radioId}
          type="radio"
          disabled={disabled}
          checked={checked}
          defaultChecked={isControlled ? undefined : defaultChecked}
          onChange={handleChange}
          className="peer absolute inset-0 m-0 size-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
          {...props}
        />
        <span
          aria-hidden="true"
          className={cx(
            "pointer-events-none absolute inset-0 rounded-full border border-border bg-surface",
            "transition-colors duration-rapid ease-standard",
            "peer-checked:border-[color:var(--color-solid)]",
            "peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-background",
            "peer-disabled:opacity-disabled",
          )}
        />
        <span
          ref={dotRef}
          aria-hidden="true"
          className={cx(
            "pointer-events-none absolute inset-0 m-auto rounded-full bg-solid",
            "peer-disabled:opacity-disabled",
            DOT_SIZE_CLASSES[size],
          )}
          style={{ willChange: "transform" }}
        />
      </span>
      {label && (
        <label
          htmlFor={radioId}
          className={cx(
            "text-foreground-high",
            LABEL_TEXT_CLASSES[size],
            disabled ? "cursor-not-allowed opacity-disabled" : "cursor-pointer",
          )}
        >
          {label}
        </label>
      )}
    </div>
  );
});
