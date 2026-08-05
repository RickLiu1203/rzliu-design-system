import {
  forwardRef,
  useCallback,
  useLayoutEffect,
  useId,
  useRef,
  useState,
} from "react";
import type { ChangeEvent, InputHTMLAttributes, ReactNode } from "react";
import { cx } from "../../lib/cx";
import {
  createIconPhysics,
  MAX_FRAME_DT,
  prefersReducedMotion,
  REST_EPSILON_SCALE,
  REST_EPSILON_VEL,
  SCALE_DAMPING,
  SCALE_STIFFNESS,
  springStep,
} from "./checkboxPhysics";
import type { IconPhysics } from "./checkboxPhysics";

export type CheckboxSize = "sm" | "md";

export interface CheckboxProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "size" | "type"
> {
  /** Box scale and label text size, proportioned against the radio/switch sizes. */
  size?: CheckboxSize;
  /** Text rendered beside the checkbox, linked via `htmlFor`/`id`. */
  label?: ReactNode;
  /** Shows a dash instead of a checkmark. Set imperatively on the native
   * element, independent of `checked`, matching native indeterminate
   * semantics (e.g. a "select all" row with a partial selection). */
  indeterminate?: boolean;
  /** Applied to the outer wrapper, not the native `<input>`. */
  className?: string;
}

const SIZE_CLASSES: Record<CheckboxSize, string> = {
  sm: "size-4",
  md: "size-5",
};

const RADIUS_CLASSES: Record<CheckboxSize, string> = {
  sm: "rounded-chip",
  md: "rounded-control",
};

const ICON_SIZE_CLASSES: Record<CheckboxSize, string> = {
  sm: "size-2.5",
  md: "size-3",
};

const LABEL_TEXT_CLASSES: Record<CheckboxSize, string> = {
  sm: "text-sm",
  md: "text-base",
};

type MarkKind = "off" | "checked" | "indeterminate";

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  function Checkbox(
    {
      size = "md",
      label,
      disabled,
      indeterminate = false,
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
    const checkboxId = id ?? generatedId;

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

    const inputRef = useRef<HTMLInputElement | null>(null);
    const setInputRef = useCallback(
      (node: HTMLInputElement | null) => {
        inputRef.current = node;
        if (typeof ref === "function") {
          ref(node);
        } else if (ref) {
          ref.current = node;
        }
      },
      [ref],
    );

    useLayoutEffect(() => {
      if (inputRef.current) {
        inputRef.current.indeterminate = indeterminate;
      }
    }, [indeterminate]);

    const iconRef = useRef<HTMLSpanElement>(null);
    const hasPositionedRef = useRef(false);
    const targetRef = useRef(0);
    const markKindRef = useRef<MarkKind>("off");
    const rafRef = useRef<number | null>(null);
    const lastTimeRef = useRef<number | null>(null);
    const physicsRef = useRef<IconPhysics>(createIconPhysics());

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
      const iconEl = iconRef.current;
      if (!iconEl) {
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

      applyScale(iconEl, p.scale);

      const atRest =
        Math.abs(target - p.scale) < REST_EPSILON_SCALE &&
        Math.abs(p.scaleV) < REST_EPSILON_VEL;

      if (atRest) {
        applyScale(iconEl, target);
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
      const iconEl = iconRef.current;
      if (!iconEl) return;

      const nextKind: MarkKind = indeterminate
        ? "indeterminate"
        : isChecked
          ? "checked"
          : "off";
      const nextTarget = nextKind === "off" ? 0 : 1;
      const prevKind = markKindRef.current;
      const prevTarget = targetRef.current;
      markKindRef.current = nextKind;
      targetRef.current = nextTarget;

      const isFirst = !hasPositionedRef.current;
      hasPositionedRef.current = true;

      if (isFirst || prefersReducedMotion()) {
        stopLoop();
        physicsRef.current = createIconPhysics();
        physicsRef.current.scale = nextTarget;
        applyScale(iconEl, nextTarget);
        return;
      }

      const markKindChanged =
        nextTarget === 1 && prevTarget === 1 && nextKind !== prevKind;

      if (markKindChanged) {
        physicsRef.current.scale = 0;
        physicsRef.current.scaleV = 0;
      }

      if (nextTarget !== prevTarget || markKindChanged) {
        startLoopIfNeeded();
      }
    };

    const syncRef = useRef(sync);
    syncRef.current = sync;

    useLayoutEffect(() => {
      syncRef.current();
    }, [isChecked, indeterminate]);

    useLayoutEffect(() => stopLoop, []);

    return (
      <div className={cx("inline-flex items-center gap-2", className)}>
        <span
          className={cx(
            "relative inline-flex shrink-0",
            SIZE_CLASSES[size],
          )}
        >
          <input
            ref={setInputRef}
            id={checkboxId}
            type="checkbox"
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
              "pointer-events-none absolute inset-0 border border-border bg-surface",
              RADIUS_CLASSES[size],
              "transition-colors duration-rapid ease-standard",
              "peer-checked:border-transparent peer-checked:bg-solid",
              "peer-indeterminate:border-transparent peer-indeterminate:bg-solid",
              "peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-background",
              "peer-disabled:opacity-disabled",
            )}
          />
          <span
            ref={iconRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 flex items-center justify-center text-solid-foreground peer-disabled:opacity-disabled"
            style={{ willChange: "transform" }}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={3.5}
              strokeLinecap="round"
              strokeLinejoin="round"
              className={ICON_SIZE_CLASSES[size]}
            >
              {indeterminate ? (
                <path d="M5 12h14" />
              ) : (
                <path d="M4 12.5l5 5L20 6" />
              )}
            </svg>
          </span>
        </span>
        {label && (
          <label
            htmlFor={checkboxId}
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
  },
);
