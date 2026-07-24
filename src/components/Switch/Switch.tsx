import {
  forwardRef,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import type { ChangeEvent, InputHTMLAttributes, ReactNode } from "react";
import { cx } from "../../lib/cx";
import {
  ALONG_DEFORM_WEIGHT,
  createThumbPhysics,
  DEFORM_DAMPING,
  DEFORM_FORCE_ACCEL,
  DEFORM_FORCE_DECEL,
  DEFORM_STIFFNESS,
  MAX_SQUASH,
  MAX_STRETCH,
  PERP_DEFORM_WEIGHT,
  POSITION_DAMPING,
  POSITION_STIFFNESS,
  prefersReducedMotion,
  REST_EPSILON_DEFORM,
  REST_EPSILON_POS,
  REST_EPSILON_VEL,
  springStep,
} from "./switchPhysics";
import type { ThumbPhysics } from "./switchPhysics";

export type SwitchSize = "sm" | "md" | "lg";

export interface SwitchProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "size" | "type"
> {
  /** Track/thumb scale, proportioned against the control-sm/md/lg heights. */
  size?: SwitchSize;
  /** Text rendered beside the switch, linked via `htmlFor`/`id`. */
  label?: ReactNode;
  /** Applied to the outer wrapper, not the native `<input>`. */
  className?: string;
}

const TRACK_SIZE_CLASSES: Record<SwitchSize, string> = {
  sm: "h-5 w-9",
  md: "h-6 w-11",
  lg: "h-7 w-13",
};

const TRACK_RADIUS_CLASSES: Record<SwitchSize, string> = {
  sm: "rounded-chip",
  md: "rounded-control",
  lg: "rounded-control",
};

const THUMB_RADIUS_CLASSES: Record<SwitchSize, string> = {
  sm: "rounded-chip-inset",
  md: "rounded-control-inset",
  lg: "rounded-control-inset",
};

const THUMB_CLASSES: Record<SwitchSize, string> = {
  sm: "size-4",
  md: "size-5",
  lg: "size-6",
};

export const Switch = forwardRef<HTMLInputElement, SwitchProps>(function Switch(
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
  const switchId = id ?? generatedId;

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

  const trackRef = useRef<HTMLSpanElement>(null);
  const thumbRef = useRef<HTMLSpanElement>(null);
  const hasPositionedRef = useRef(false);
  const targetXRef = useRef(0);
  const thumbSizeRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number | null>(null);
  const physicsRef = useRef<ThumbPhysics>(createThumbPhysics());

  const applyInstant = (el: HTMLSpanElement, x: number) => {
    el.style.transform = `translate(${x}px, 0px)`;
  };

  const applyTransform = (
    el: HTMLSpanElement,
    p: ThumbPhysics,
    thumbSize: number,
  ) => {
    const deform = Math.max(-MAX_SQUASH, Math.min(MAX_STRETCH, p.deform));
    const scaleAlong = 1 + deform * ALONG_DEFORM_WEIGHT;
    const scalePerp = 1 - deform * PERP_DEFORM_WEIGHT;
    const pivotX = p.travelDirection >= 0 ? thumbSize : 0;
    const pivotY = thumbSize / 2;

    el.style.transform =
      `translate(${p.x}px, 0px) ` +
      `translate(${pivotX}px, ${pivotY}px) scale(${scaleAlong}, ${scalePerp}) translate(${-pivotX}px, ${-pivotY}px)`;
  };

  const stopLoop = () => {
    if (rafRef.current != null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    lastTimeRef.current = null;
  };

  const tick = (now: number) => {
    const thumbEl = thumbRef.current;
    if (!thumbEl) {
      rafRef.current = null;
      return;
    }

    const last = lastTimeRef.current ?? now;
    const dt = Math.min((now - last) / 1000, 0.032);
    lastTimeRef.current = now;

    const p = physicsRef.current;
    const targetX = targetXRef.current;

    [p.x, p.xV] = springStep(
      p.x,
      p.xV,
      targetX,
      POSITION_STIFFNESS,
      POSITION_DAMPING,
      dt,
    );

    const speed = Math.abs(p.xV);
    const speedDelta = dt > 0 ? (speed - p.prevSpeed) / dt : 0;
    p.prevSpeed = speed;

    const deformForce =
      speedDelta >= 0
        ? DEFORM_FORCE_ACCEL * speedDelta
        : DEFORM_FORCE_DECEL * speedDelta;
    const deformAccel =
      -DEFORM_STIFFNESS * p.deform - DEFORM_DAMPING * p.deformV + deformForce;
    p.deformV += deformAccel * dt;
    p.deform += p.deformV * dt;

    applyTransform(thumbEl, p, thumbSizeRef.current);

    const atRest =
      Math.abs(targetX - p.x) < REST_EPSILON_POS &&
      Math.abs(p.xV) < REST_EPSILON_VEL &&
      Math.abs(p.deform) < REST_EPSILON_DEFORM &&
      Math.abs(p.deformV) < REST_EPSILON_DEFORM * 10;

    if (atRest) {
      applyInstant(thumbEl, targetX);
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

  const measure = () => {
    const trackEl = trackRef.current;
    const thumbEl = thumbRef.current;
    if (!trackEl || !thumbEl) return;

    const inset = thumbEl.offsetLeft;
    const thumbWidth = thumbEl.offsetWidth;
    thumbSizeRef.current = thumbWidth;
    const travel = trackEl.clientWidth - thumbWidth - inset * 2;
    const nextTargetX = isChecked ? Math.max(travel, 0) : 0;
    const prevTargetX = targetXRef.current;
    targetXRef.current = nextTargetX;

    const isFirst = !hasPositionedRef.current;
    hasPositionedRef.current = true;

    if (isFirst || prefersReducedMotion()) {
      stopLoop();
      physicsRef.current = createThumbPhysics();
      physicsRef.current.x = nextTargetX;
      applyInstant(thumbEl, nextTargetX);
      return;
    }

    if (nextTargetX !== prevTargetX) {
      physicsRef.current.travelDirection = nextTargetX > prevTargetX ? 1 : -1;
      startLoopIfNeeded();
    }
  };

  const measureRef = useRef(measure);
  measureRef.current = measure;

  // Mount-only: sets up the ResizeObserver once. Kept separate from the
  // checked/size effect below so toggling the switch doesn't tear down and
  // recreate the observer on every click.
  useLayoutEffect(() => {
    const trackEl = trackRef.current;
    if (!trackEl) return;

    measureRef.current();

    const observer = new ResizeObserver(() => measureRef.current());
    observer.observe(trackEl);

    return () => {
      observer.disconnect();
    };
  }, []);

  useLayoutEffect(() => {
    measureRef.current();
  }, [isChecked, size]);

  useLayoutEffect(() => stopLoop, []);

  return (
    <div className={cx("inline-flex items-center gap-2", className)}>
      <span
        ref={trackRef}
        className={cx(
          "relative inline-flex shrink-0",
          TRACK_SIZE_CLASSES[size],
        )}
      >
        <input
          ref={ref}
          id={switchId}
          type="checkbox"
          role="switch"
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
            "pointer-events-none absolute inset-0 border border-border bg-control-border",
            "transition-colors duration-rapid ease-standard",
            "peer-checked:border-transparent peer-checked:bg-solid",
            "peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-background",
            "peer-disabled:opacity-disabled",
            TRACK_RADIUS_CLASSES[size],
          )}
        />
        <span
          ref={thumbRef}
          aria-hidden="true"
          className={cx(
            "pointer-events-none absolute top-0.5 left-0.5 border border-border bg-switch-thumb-off peer-checked:bg-raised",
            "transition-colors duration-rapid ease-standard",
            THUMB_CLASSES[size],
            THUMB_RADIUS_CLASSES[size],
          )}
          style={{ willChange: "transform", transformOrigin: "0 0" }}
        />
      </span>
      {label && (
        <label
          htmlFor={switchId}
          className={cx(
            "text-sm text-foreground-high",
            disabled ? "cursor-not-allowed opacity-disabled" : "cursor-pointer",
          )}
        >
          {label}
        </label>
      )}
    </div>
  );
});
