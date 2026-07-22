import { forwardRef } from "react";
import type { ButtonHTMLAttributes, ReactNode } from "react";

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
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  solid:
    "border-transparent bg-solid text-solid-foreground hover:bg-solid-hover active:bg-solid-active",
  secondary:
    "border-border bg-transparent text-foreground-high hover:bg-interactive-hover active:bg-interactive-active",
  // Border is transparent at rest and reveals on hover/focus alongside the
  // fill -- keeps Ghost quieter than Secondary by default while still
  // getting a border once engaged.
  ghost:
    "border-transparent bg-transparent text-foreground-high hover:border-border hover:bg-interactive-hover active:bg-interactive-active",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "h-control-sm gap-1.5 rounded-chip px-3.5 text-sm [&_svg]:size-icon-sm",
  md: "h-control-md gap-2 rounded-control px-5 text-base [&_svg]:size-icon-md",
  lg: "h-control-lg gap-2.5 rounded-control px-6 text-lg [&_svg]:size-icon-lg",
};

function cx(...classes: Array<string | false | undefined>) {
  return classes.filter(Boolean).join(" ");
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  function Button(
    {
      variant = "solid",
      size = "md",
      leadingIcon,
      trailingIcon,
      className,
      children,
      ...props
    },
    ref,
  ) {
    return (
      <button
        ref={ref}
        className={cx(
          "inline-flex items-center justify-center whitespace-nowrap border",
          "transition-colors duration-fast ease-standard",
          "outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          "disabled:opacity-disabled disabled:pointer-events-none",
          VARIANT_CLASSES[variant],
          SIZE_CLASSES[size],
          className,
        )}
        {...props}
      >
        {leadingIcon}
        {children}
        {trailingIcon}
      </button>
    );
  },
);
