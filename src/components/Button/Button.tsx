import { forwardRef, memo } from "react";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { Loader2 } from "lucide-react";
import { cx } from "../../lib/cx";
import { usePressBounce } from "../../lib/usePressBounce";

export type ButtonVariant = "solid" | "secondary" | "ghost";
export type ButtonSize = "xs" | "sm" | "md" | "lg";
export type ButtonAlign = "leading" | "center" | "trailing";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Visual weight. Solid for the primary action per view, Secondary for an
   * always-bordered alternative, Ghost for the lowest-emphasis action. */
  variant?: ButtonVariant;
  /** Maps to the control-xs/control-sm/control-md/control-lg tokens from the Sizing foundation. */
  size?: ButtonSize;
  /** Icon rendered before the label. Sized automatically to match `size`. */
  leadingIcon?: ReactNode;
  /** Icon rendered after the label. Sized automatically to match `size`. Can
   * be combined with `leadingIcon` -- both slots are independent. */
  trailingIcon?: ReactNode;
  /** Horizontal position of the icon/label content within the button's box.
   * Only visible once the button is wider than its content, e.g. with
   * `fullWidth` or an explicit width. */
  align?: ButtonAlign;
  /** Stretches the button to fill its container's width. */
  fullWidth?: boolean;
  /** Replaces `leadingIcon`/`trailingIcon` with a spinner and disables the
   * button while a submit/async action is in flight. */
  isLoading?: boolean;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  solid:
    "border-transparent bg-solid text-solid-foreground enabled:hover:bg-solid-hover",
  secondary:
    "border-border bg-transparent text-foreground-high enabled:hover:inset-shadow-[0_0_0_999px_var(--color-overlay-hover)]",
  ghost:
    "border-transparent bg-transparent text-foreground-high enabled:hover:border-border enabled:hover:inset-shadow-[0_0_0_999px_var(--color-overlay-hover)]",
};

export const BUTTON_PADDING_X: Record<ButtonSize, string> = {
  xs: "px-2.5",
  sm: "px-3.5",
  md: "px-4.5",
  lg: "px-5.5",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  xs: `h-control-xs rounded-chip ${BUTTON_PADDING_X.xs} text-xs [&_svg]:size-icon-xs`,
  sm: `h-control-sm rounded-chip ${BUTTON_PADDING_X.sm} text-sm [&_svg]:size-icon-sm`,
  md: `h-control-md rounded-control ${BUTTON_PADDING_X.md} text-base [&_svg]:size-icon-md`,
  lg: `h-control-lg rounded-control ${BUTTON_PADDING_X.lg} text-lg [&_svg]:size-icon-lg`,
};

const ALIGN_CLASSES: Record<ButtonAlign, string> = {
  leading: "justify-start",
  center: "justify-center",
  trailing: "justify-end",
};

const CONTENT_GAP_CLASSES: Record<ButtonSize, string> = {
  xs: "gap-1",
  sm: "gap-1.5",
  md: "gap-2",
  lg: "gap-2.5",
};

const PRESS_INTENSITY: Record<ButtonSize, number> = {
  xs: 1.3,
  sm: 1.15,
  md: 1,
  lg: 0.85,
};

export const Button = memo(
  forwardRef<HTMLButtonElement, ButtonProps>(function Button(
    {
      variant = "solid",
      size = "md",
      leadingIcon,
      trailingIcon,
      align = "center",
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
          "relative inline-flex items-center whitespace-nowrap border",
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
        {align === "center" && (leadingIcon || trailingIcon) ? (
          <span
            className={cx(
              "grid w-full grid-cols-[1fr_auto_1fr] items-center",
              CONTENT_GAP_CLASSES[size],
              isLoading && "invisible",
            )}
          >
            <span className="justify-self-start">{leadingIcon}</span>
            <span className="justify-self-center">{children}</span>
            <span className="justify-self-end">{trailingIcon}</span>
          </span>
        ) : (
          <span
            className={cx(
              "flex w-full items-center",
              CONTENT_GAP_CLASSES[size],
              isLoading && "invisible",
            )}
          >
            {leadingIcon && align !== "leading" && leadingIcon}
            <span
              className={cx(
                "flex flex-1 items-center",
                CONTENT_GAP_CLASSES[size],
                ALIGN_CLASSES[align],
              )}
            >
              {leadingIcon && align === "leading" && leadingIcon}
              {children}
              {trailingIcon && align === "trailing" && trailingIcon}
            </span>
            {trailingIcon && align !== "trailing" && trailingIcon}
          </span>
        )}
        {isLoading && (
          <span className="absolute inset-0 flex items-center justify-center">
            <Loader2 className="animate-spin" />
          </span>
        )}
      </button>
    );
  }),
);

Button.displayName = "Button";
