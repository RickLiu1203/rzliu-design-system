import { forwardRef, memo } from "react";
import type { HTMLAttributes, ReactNode } from "react";
import { cx } from "../../lib/cx";

export type TagSize = "xs" | "sm" | "md";
export type TagVariant = "primary" | "secondary";
export type TagTone = "neutral" | "positive" | "negative";

export interface TagProps extends HTMLAttributes<HTMLSpanElement> {
  /** Visual weight. Secondary is the quiet, bordered default; Primary is a
   * filled, higher-emphasis treatment for a tag that should stand out. */
  variant?: TagVariant;
  /** Semantic color override for the label text and icon, independent of
   * `variant`. `positive`/`negative` map to the Foundations status tokens
   * (`--color-success`/`--color-error`) -- the only two status colors in the
   * system -- for things like income/expense or up/down indicators. Leave as
   * `neutral` for a plain, non-semantic label. */
  tone?: TagTone;
  /** Maps to the control-xs/control-sm/control-md tokens from the Sizing
   * foundation. No `lg` -- tags are a compact, densely-repeated label by
   * convention, same as Chip. `xs` is Tag-only, for very dense contexts
   * (e.g. inline metadata rows) where even Chip's `sm` reads too heavy. */
  size?: TagSize;
  /** Icon rendered before the label. Sized automatically to match `size`. */
  leadingIcon?: ReactNode;
}

const ROOT_BASE =
  "inline-flex min-w-0 select-none items-center whitespace-nowrap border rounded-full";

const VARIANT_CLASSES: Record<TagVariant, string> = {
  primary: "border-transparent bg-solid",
  secondary: "border-border bg-transparent",
};

const VARIANT_TEXT_CLASSES: Record<TagVariant, string> = {
  primary: "text-solid-foreground",
  secondary: "text-foreground-high",
};

const TONE_TEXT_CLASSES: Record<Exclude<TagTone, "neutral">, string> = {
  positive: "text-success",
  negative: "text-error",
};

const SIZE_CLASSES: Record<TagSize, string> = {
  xs: "h-control-xs px-2.5 text-2xs [&_svg]:size-icon-xs",
  sm: "h-control-sm px-3.5 text-xs [&_svg]:size-icon-sm",
  md: "h-control-md px-4.5 text-sm [&_svg]:size-icon-md",
};

const GAP_CLASSES: Record<TagSize, string> = {
  xs: "gap-0.5",
  sm: "gap-1.5",
  md: "gap-2.5",
};

export const Tag = memo(
  forwardRef<HTMLSpanElement, TagProps>(function Tag(
    {
      variant = "secondary",
      tone = "neutral",
      size = "sm",
      leadingIcon,
      className,
      children,
      ...props
    },
    ref,
  ) {
    return (
      <span
        ref={ref}
        className={cx(
          ROOT_BASE,
          VARIANT_CLASSES[variant],
          tone === "neutral"
            ? VARIANT_TEXT_CLASSES[variant]
            : TONE_TEXT_CLASSES[tone],
          SIZE_CLASSES[size],
          GAP_CLASSES[size],
          className,
        )}
        {...props}
      >
        {leadingIcon}
        <span className="truncate">{children}</span>
      </span>
    );
  }),
);

Tag.displayName = "Tag";
