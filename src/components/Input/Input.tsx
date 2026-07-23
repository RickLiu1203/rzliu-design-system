import { forwardRef, useId, useState } from "react";
import type { FocusEvent, InputHTMLAttributes, ReactNode } from "react";
import { Asterisk } from "lucide-react";
import "./Input.css";

export type InputSize = "sm" | "md" | "lg";

export interface InputProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "size"
> {
  /** Maps to the control-sm/control-md/control-lg tokens from the Sizing foundation. */
  size?: InputSize;
  /** Icon rendered before the field. Sized automatically to match `size`. */
  leadingIcon?: ReactNode;
  /** Icon rendered after the field. Sized automatically to match `size`. Can
   * be combined with `leadingIcon` -- both slots are independent. */
  trailingIcon?: ReactNode;
  /** Marks the field as failing validation. No status colors exist in this
   * system, so this swaps the border to the high-contrast foreground token
   * instead of a red/error hue -- pair it with `errorMessage`. */
  invalid?: boolean;
  /** Text rendered above the field, linked via `htmlFor`/`id`. */
  label?: ReactNode;
  /** Muted text rendered below the field. Hidden while `errorMessage` is set. */
  helperText?: ReactNode;
  /** Text rendered below the field in place of `helperText`. Intended to be
   * paired with `invalid` but does not set it automatically. */
  errorMessage?: ReactNode;
  /** Marks the field as required on the native `<input>` and appends a `*`
   * to `label`. Has no effect without `label`. */
  required?: boolean;
  /** Applied to the field's outer container, not the native `<input>`. */
  className?: string;
}

type BorderState = "neutral" | "focus" | "invalid";

const RING_COLOR_VAR: Record<BorderState, string> = {
  neutral: "var(--color-control-border)",
  focus: "var(--color-foreground-medium)",
  invalid: "var(--color-foreground-high)",
};

const OUTER_SIZE_CLASSES: Record<InputSize, string> = {
  sm: "h-control-sm rounded-chip",
  md: "h-control-md rounded-control",
  lg: "h-control-lg rounded-control",
};

const INNER_SIZE_CLASSES: Record<InputSize, string> = {
  sm: "rounded-chip-inset px-3.5 text-sm [&_svg]:size-icon-sm",
  md: "rounded-control-inset px-5 text-base [&_svg]:size-icon-md",
  lg: "rounded-control-inset px-6 text-lg [&_svg]:size-icon-lg",
};

const CONTENT_GAP_CLASSES: Record<InputSize, string> = {
  sm: "gap-1.5",
  md: "gap-2",
  lg: "gap-2.5",
};

function cx(...classes: Array<string | false | undefined>) {
  return classes.filter(Boolean).join(" ");
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  {
    size = "md",
    leadingIcon,
    trailingIcon,
    invalid = false,
    label,
    helperText,
    errorMessage,
    required = false,
    disabled,
    className,
    id,
    onFocus,
    onBlur,
    ...props
  },
  ref,
) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const noteId = errorMessage || helperText ? `${inputId}-note` : undefined;

  const [isFocused, setIsFocused] = useState(false);
  const borderState: BorderState = invalid
    ? "invalid"
    : isFocused
      ? "focus"
      : "neutral";
  const ringColor = RING_COLOR_VAR[borderState];

  const [backdropColor, setBackdropColor] = useState(ringColor);

  const handleFocus = (event: FocusEvent<HTMLInputElement>) => {
    setIsFocused(event.target.matches(":focus-visible"));
    onFocus?.(event);
  };
  const handleBlur = (event: FocusEvent<HTMLInputElement>) => {
    setIsFocused(false);
    onBlur?.(event);
  };

  return (
    <div className="group flex w-full flex-col gap-1">
      {label && (
        <label
          htmlFor={inputId}
          className="inline-flex items-center gap-0.5 text-sm text-foreground-low transition-colors duration-normal ease-standard group-has-[:focus-visible]:text-foreground-medium"
        >
          {label}
          {required && <Asterisk aria-hidden="true" className="size-3" />}
        </label>
      )}
      <div
        className={cx(
          "relative w-full",
          "has-[:disabled]:opacity-disabled has-[:disabled]:pointer-events-none",
          OUTER_SIZE_CLASSES[size],
          className,
        )}
      >
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-[inherit]"
          style={{ backgroundColor: backdropColor }}
        />
        <div
          key={borderState}
          aria-hidden
          className="input-ring-sweep pointer-events-none absolute inset-y-0 left-0 w-0 rounded-[inherit]"
          style={{ backgroundColor: ringColor }}
          onAnimationEnd={() => setBackdropColor(ringColor)}
        />
        <div
          className={cx(
            "absolute inset-px flex items-center bg-control",
            INNER_SIZE_CLASSES[size],
            CONTENT_GAP_CLASSES[size],
          )}
        >
          {leadingIcon && (
            <span className="flex shrink-0 items-center text-foreground-low">
              {leadingIcon}
            </span>
          )}
          <input
            ref={ref}
            id={inputId}
            disabled={disabled}
            required={required}
            aria-invalid={invalid || undefined}
            aria-describedby={noteId}
            onFocus={handleFocus}
            onBlur={handleBlur}
            className="w-full min-w-0 bg-transparent text-foreground-high outline-none placeholder:text-foreground-low disabled:cursor-not-allowed"
            {...props}
          />
          {trailingIcon && (
            <span className="flex shrink-0 items-center text-foreground-low">
              {trailingIcon}
            </span>
          )}
        </div>
      </div>
      {(errorMessage || helperText) && (
        <p
          id={noteId}
          className={cx(
            "text-sm",
            errorMessage ? "text-foreground-high" : "text-foreground-low",
          )}
        >
          {errorMessage || helperText}
        </p>
      )}
    </div>
  );
});
