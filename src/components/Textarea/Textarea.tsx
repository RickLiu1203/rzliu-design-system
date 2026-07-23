import { forwardRef, useId, useState } from "react";
import type { FocusEvent, ReactNode, TextareaHTMLAttributes } from "react";
import { Asterisk } from "lucide-react";
import "./Textarea.css";

export type TextareaSize = "sm" | "md" | "lg";

export interface TextareaProps
  extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "size"> {
  /** Maps to the sm/md/lg text and padding scale shared with `Input`. */
  size?: TextareaSize;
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
  /** Marks the field as required on the native `<textarea>` and appends a
   * `*` to `label`. Has no effect without `label`. */
  required?: boolean;
  /** Lets the user drag the bottom-right corner to resize the field
   * vertically. */
  resizable?: boolean;
  /** Applied to the field's outer container, not the native `<textarea>`. */
  className?: string;
}

type BorderState = "neutral" | "focus" | "invalid";

const RING_COLOR_VAR: Record<BorderState, string> = {
  neutral: "var(--color-control-border)",
  focus: "var(--color-foreground-medium)",
  invalid: "var(--color-foreground-high)",
};

const OUTER_RADIUS_CLASSES: Record<TextareaSize, string> = {
  sm: "rounded-chip",
  md: "rounded-control",
  lg: "rounded-control",
};

const FIELD_SIZE_CLASSES: Record<TextareaSize, string> = {
  sm: "px-3.5 py-2 text-sm",
  md: "px-5 py-2.5 text-base",
  lg: "px-6 py-3 text-lg",
};

function cx(...classes: Array<string | false | undefined>) {
  return classes.filter(Boolean).join(" ");
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  function Textarea(
    {
      size = "md",
      invalid = false,
      label,
      helperText,
      errorMessage,
      required = false,
      resizable = true,
      rows = 4,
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
    const fieldId = id ?? generatedId;
    const noteId = errorMessage || helperText ? `${fieldId}-note` : undefined;

    const [isFocused, setIsFocused] = useState(false);
    const borderState: BorderState = invalid
      ? "invalid"
      : isFocused
        ? "focus"
        : "neutral";
    const ringColor = RING_COLOR_VAR[borderState];

    const [backdropColor, setBackdropColor] = useState(ringColor);

    const handleFocus = (event: FocusEvent<HTMLTextAreaElement>) => {
      setIsFocused(event.target.matches(":focus-visible"));
      onFocus?.(event);
    };
    const handleBlur = (event: FocusEvent<HTMLTextAreaElement>) => {
      setIsFocused(false);
      onBlur?.(event);
    };

    return (
      <div className="group flex w-full flex-col gap-1">
        {label && (
          <label
            htmlFor={fieldId}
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
            OUTER_RADIUS_CLASSES[size],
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
            className="textarea-ring-sweep pointer-events-none absolute inset-y-0 left-0 w-0 rounded-[inherit]"
            style={{ backgroundColor: ringColor }}
            onAnimationEnd={() => setBackdropColor(ringColor)}
          />
          <textarea
            ref={ref}
            id={fieldId}
            rows={rows}
            disabled={disabled}
            required={required}
            aria-invalid={invalid || undefined}
            aria-describedby={noteId}
            onFocus={handleFocus}
            onBlur={handleBlur}
            className={cx(
              "relative block w-full overflow-auto rounded-[inherit] border border-transparent bg-control bg-clip-padding text-foreground-high outline-none placeholder:text-foreground-low disabled:cursor-not-allowed",
              resizable ? "resize-y" : "resize-none",
              FIELD_SIZE_CLASSES[size],
            )}
            {...props}
          />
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
  },
);
