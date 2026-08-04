import { forwardRef } from "react";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { Loader2 } from "lucide-react";
import { cx } from "../../lib/cx";
import { usePressBounce } from "../../lib/usePressBounce";

export type ButtonVariant = "solid" | "secondary" | "ghost";
export type ButtonSize = "sm" | "md" | "lg";

export interface IconButtonProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "children"
> {
  /** Visual weight. Solid for the primary action per view, Secondary for an
   * always-bordered alternative, Ghost for the lowest-emphasis action. */
  variant?: ButtonVariant;
  /** Maps to the control-sm/control-md/control-lg tokens from the Sizing
   * foundation -- width and height are both driven by the same token, so the
   * control is always square and matches Button's footprint at each size. */
  size?: ButtonSize;
  /** The single icon rendered inside the button. */
  icon: ReactNode;
  /** Replaces `icon` with a spinner and disables the button while a
   * submit/async action is in flight. */
  isLoading?: boolean;
  /** Icon-only controls have no visible label, so an accessible name is
   * required for screen readers. */
  "aria-label": string;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  solid: "border-transparent bg-solid text-solid-foreground enabled:hover:bg-solid-hover",
  secondary:
    "border-border bg-transparent text-foreground-high enabled:hover:inset-shadow-[0_0_0_999px_var(--color-overlay-hover)]",
  ghost:
    "border-transparent bg-transparent text-foreground-high enabled:hover:border-border enabled:hover:inset-shadow-[0_0_0_999px_var(--color-overlay-hover)]",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "h-control-sm w-control-sm rounded-chip [&_svg]:size-icon-sm",
  md: "h-control-md w-control-md rounded-control [&_svg]:size-icon-md",
  lg: "h-control-lg w-control-lg rounded-control [&_svg]:size-icon-lg",
};

/** Scales the press-bounce squash/bulge so smaller controls read snappier
 * and larger ones feel a touch more substantial rather than sluggish. */
const PRESS_INTENSITY: Record<ButtonSize, number> = {
  sm: 1.15,
  md: 1,
  lg: 0.85,
};

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(
  function IconButton(
    {
      variant = "solid",
      size = "md",
      icon,
      isLoading = false,
      type = "button",
      disabled,
      className,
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
          "inline-flex items-center justify-center border will-change-transform",
          "transition-[color,background-color,border-color,box-shadow] duration-rapid ease-standard",
          "outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          "disabled:cursor-not-allowed disabled:opacity-disabled",
          VARIANT_CLASSES[variant],
          SIZE_CLASSES[size],
          className,
        )}
        {...props}
      >
        {isLoading ? <Loader2 className="animate-spin" /> : icon}
      </button>
    );
  },
);
