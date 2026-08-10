import { forwardRef, memo, useRef, useState } from "react";
import type {
  AnimationEvent,
  ButtonHTMLAttributes,
  MouseEvent,
  ReactNode,
} from "react";
import { X } from "lucide-react";
import { cx } from "../../lib/cx";
import { usePressBounce } from "../../lib/usePressBounce";
import "./Chip.css";

export type ChipSize = "xs" | "sm" | "md";
export type ChipTone = "neutral" | "positive" | "negative";

export interface ChipProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "type"
> {
  /** Maps to the control-xs/control-sm/control-md tokens from the Sizing
   * foundation. No `lg` -- chips are a compact, densely-repeated control by
   * convention. */
  size?: ChipSize;
  /** Semantic color override for the label text and icon, independent of
   * `selected`. `positive`/`negative` map to the Foundations status tokens
   * (`--color-success`/`--color-error`) -- the only two status colors in the
   * system -- for things like income/expense filter chips. Leave as
   * `neutral` for a plain, non-semantic chip. */
  tone?: ChipTone;
  /** Whether this chip is the active member of a filter set or choice group.
   * Fully controlled -- Chip holds no internal selection state. Omit for
   * chips with no selection concept (e.g. a plain dismissible tag chip). */
  selected?: boolean;
  /** Icon rendered before the label. Sized automatically to match `size`. */
  leadingIcon?: ReactNode;
  /** Renders a trailing dismiss control and splits the chip into two
   * independently focusable buttons (select + dismiss) -- a <button> can't
   * contain a nested <button>. Fires after the chip's built-in fade/scale
   * exit animation finishes (not immediately on click) -- remove the item
   * from the underlying list at that point. Chip fades and shrinks in
   * place; it does not animate the surrounding layout, so removing it will
   * cause neighboring items to reflow instantly. */
  onDismiss?: (event: MouseEvent<HTMLButtonElement>) => void;
  /** Accessible name for the dismiss control, e.g. "Remove resume.pdf".
   * Defaults to `Remove ${children}` when `children` is a plain string,
   * otherwise falls back to "Remove". Ignored unless `onDismiss` is set. */
  dismissLabel?: string;
}

const ROOT_BASE =
  "relative inline-flex items-center whitespace-nowrap border rounded-chip transition-[color,background-color,border-color,box-shadow] duration-rapid ease-standard";

const FOCUS_RING =
  "outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

const BUTTON_ROOT_CLASSES = `${FOCUS_RING} disabled:cursor-not-allowed disabled:opacity-disabled disabled:pointer-events-none`;

const DIV_ROOT_CLASSES =
  "min-w-0 has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-disabled has-[:disabled]:pointer-events-none";

const SIZE_CLASSES: Record<ChipSize, string> = {
  xs: "h-control-xs px-2 text-2xs [&_svg]:size-icon-xs",
  sm: "h-control-sm px-2.5 text-xs [&_svg]:size-icon-sm",
  md: "h-control-md px-3 text-sm [&_svg]:size-icon-md",
};

const GAP_CLASSES: Record<ChipSize, string> = {
  xs: "gap-0.5",
  sm: "gap-1.5",
  md: "gap-2.5",
};

const PRESS_INTENSITY: Record<ChipSize, number> = {
  xs: 1.3,
  sm: 1.15,
  md: 1,
};

const RESTING_CLASSES =
  "border-border bg-transparent hover:inset-shadow-[0_0_0_999px_var(--color-overlay-hover)]";

const SELECTED_CLASSES =
  "border-transparent bg-surface-selected hover:inset-shadow-[0_0_0_999px_var(--color-overlay-hover)]";

const NEUTRAL_TEXT_CLASSES = "text-foreground-high";

const TONE_TEXT_CLASSES: Record<Exclude<ChipTone, "neutral">, string> = {
  positive: "text-success",
  negative: "text-error",
};

function resolveDismissLabel(
  dismissLabel: string | undefined,
  children: ReactNode,
) {
  if (dismissLabel) return dismissLabel;
  return typeof children === "string" ? `Remove ${children}` : "Remove";
}

export const Chip = memo(
  forwardRef<HTMLButtonElement, ChipProps>(function Chip(
    {
      size = "sm",
      selected,
      tone = "neutral",
      leadingIcon,
      onDismiss,
      dismissLabel,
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
    const surfaceClasses = selected ? SELECTED_CLASSES : RESTING_CLASSES;
    const textClasses =
      tone === "neutral" ? NEUTRAL_TEXT_CLASSES : TONE_TEXT_CLASSES[tone];

    const pressBounce = usePressBounce<HTMLButtonElement>(
      onDismiss ? null : ref,
      disabled,
      PRESS_INTENSITY[size],
    );
    const capsulePress = usePressBounce<HTMLDivElement>(
      null,
      disabled,
      PRESS_INTENSITY[size],
    );

    const dismissEventRef = useRef<MouseEvent<HTMLButtonElement> | null>(null);
    const [isExiting, setIsExiting] = useState(false);

    const handleDismissClick = (event: MouseEvent<HTMLButtonElement>) => {
      event.stopPropagation();
      if (isExiting) return;
      dismissEventRef.current = event;
      setIsExiting(true);
    };

    const handleExitAnimationEnd = (event: AnimationEvent<HTMLDivElement>) => {
      if (event.animationName === "chip-exit" && dismissEventRef.current) {
        onDismiss?.(dismissEventRef.current);
      }
    };

    if (!onDismiss) {
      return (
        <button
          ref={pressBounce.ref}
          type="button"
          disabled={disabled}
          aria-pressed={selected}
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
            ROOT_BASE,
            BUTTON_ROOT_CLASSES,
            SIZE_CLASSES[size],
            GAP_CLASSES[size],
            surfaceClasses,
            textClasses,
            className,
          )}
          {...props}
        >
          {leadingIcon}
          {children}
        </button>
      );
    }

    return (
      <div
        ref={capsulePress.ref}
        onAnimationEnd={handleExitAnimationEnd}
        className={cx(
          ROOT_BASE,
          DIV_ROOT_CLASSES,
          SIZE_CLASSES[size],
          GAP_CLASSES[size],
          surfaceClasses,
          textClasses,
          isExiting && "chip-exit pointer-events-none",
          className,
        )}
      >
        <button
          ref={ref}
          type="button"
          disabled={disabled}
          aria-pressed={selected}
          onPointerDown={(event) => {
            capsulePress.onPointerDown();
            onPointerDown?.(event);
          }}
          onPointerUp={(event) => {
            capsulePress.onPointerUp();
            onPointerUp?.(event);
          }}
          onPointerLeave={(event) => {
            capsulePress.onPointerLeave();
            onPointerLeave?.(event);
          }}
          onPointerCancel={(event) => {
            capsulePress.onPointerCancel();
            onPointerCancel?.(event);
          }}
          className={cx(
            "flex min-w-0 flex-1 items-center rounded-chip-inset",
            FOCUS_RING,
            GAP_CLASSES[size],
            "disabled:cursor-not-allowed",
          )}
          {...props}
        >
          {leadingIcon}
          <span className="truncate">{children}</span>
        </button>
        <button
          type="button"
          disabled={disabled}
          aria-label={resolveDismissLabel(dismissLabel, children)}
          onClick={handleDismissClick}
          className={cx(
            "shrink-0 rounded-chip-inset text-current opacity-70 transition-opacity duration-rapid ease-standard hover:opacity-100 disabled:cursor-not-allowed",
            FOCUS_RING,
          )}
        >
          <X />
        </button>
      </div>
    );
  }),
);

Chip.displayName = "Chip";
