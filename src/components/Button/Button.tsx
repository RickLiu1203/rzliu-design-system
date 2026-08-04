import { forwardRef } from "react";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { Loader2 } from "lucide-react";
import { cx } from "../../lib/cx";
import { usePressBounce } from "../../lib/usePressBounce";

export type ButtonVariant = "solid" | "secondary" | "ghost";
export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Visual weight. Solid for the primary action per view, Secondary for an
   * always-bordered alternative, Ghost for the lowest-emphasis action. */
  variant?: ButtonVariant;
  /** Maps to the control-sm/control-md/control-lg tokens from the Sizing foundation. */
  size?: ButtonSize;
  /** Icon rendered before the label. Sized automatically to match `size`. */
  leadingIcon?: ReactNode;
  /** Icon rendered after the label. Sized automatically to match `size`. Can
   * be combined with `leadingIcon` -- both slots are independent. */
  trailingIcon?: ReactNode;
  /** Stretches the button to fill its container's width. */
  fullWidth?: boolean;
  /** Replaces `leadingIcon`/`trailingIcon` with a spinner and disables the
   * button while a submit/async action is in flight. */
  isLoading?: boolean;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  solid: "border-transparent bg-solid text-solid-foreground enabled:hover:bg-solid-hover",
  secondary:
    "border-border bg-transparent text-foreground-high enabled:hover:inset-shadow-[0_0_0_999px_var(--color-overlay-hover)]",
  ghost:
    "border-transparent bg-transparent text-foreground-high enabled:hover:border-border enabled:hover:inset-shadow-[0_0_0_999px_var(--color-overlay-hover)]",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "h-control-sm rounded-chip px-3.5 text-sm [&_svg]:size-icon-sm",
  md: "h-control-md rounded-control px-4.5 text-base [&_svg]:size-icon-md",
  lg: "h-control-lg rounded-control px-5.5 text-lg [&_svg]:size-icon-lg",
};

const CONTENT_GAP_CLASSES: Record<ButtonSize, string> = {
  sm: "gap-1.5",
  md: "gap-2",
  lg: "gap-2.5",
};

/** Scales the press-bounce squash/bulge so smaller controls read snappier
 * and larger ones feel a touch more substantial rather than sluggish. */
const PRESS_INTENSITY: Record<ButtonSize, number> = {
  sm: 1.15,
  md: 1,
  lg: 0.85,
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  function Button(
    {
      variant = "solid",
      size = "md",
      leadingIcon,
      trailingIcon,
      fullWidth = false,
      isLoading = false,
      type = "button",
      disabled,
      className,
      children,
      onPointerDown,
      onPointerUp,
      onPointerLeave,
      onPointerCancel,
      ...props
    },
    ref,
  ) {
    const pressBounce = usePressBounce<HTMLButtonElement>(
      ref,
      disabled || isLoading,
      PRESS_INTENSITY[size],
    );

    return (
      <button
        ref={pressBounce.ref}
        type={type}
        disabled={disabled || isLoading}
        aria-busy={isLoading || undefined}
        onPointerDown={(event) => {
          pressBounce.onPointerDown();
          onPointerDown?.(event);
        }}
        onPointerUp={(event) => {
          pressBounce.onPointerUp();
          onPointerUp?.(event);
        }}
        onPointerLeave={(event) => {
          pressBounce.onPointerLeave();
          onPointerLeave?.(event);
        }}
        onPointerCancel={(event) => {
          pressBounce.onPointerCancel();
          onPointerCancel?.(event);
        }}
        className={cx(
          "relative inline-flex items-center justify-center whitespace-nowrap border will-change-transform",
          "transition-[color,background-color,border-color,box-shadow] duration-rapid ease-standard",
          "outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          "disabled:cursor-not-allowed disabled:opacity-disabled",
          VARIANT_CLASSES[variant],
          SIZE_CLASSES[size],
          fullWidth && "w-full",
          className,
        )}
        {...props}
      >
        <span
          className={cx(
            "inline-flex items-center",
            CONTENT_GAP_CLASSES[size],
            isLoading && "invisible",
          )}
        >
          {leadingIcon}
          {children}
          {trailingIcon}
        </span>
        {isLoading && (
          <span className="absolute inset-0 flex items-center justify-center">
            <Loader2 className="animate-spin" />
          </span>
        )}
      </button>
    );
  },
);
