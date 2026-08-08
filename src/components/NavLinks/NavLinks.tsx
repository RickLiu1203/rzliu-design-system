import { forwardRef, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { MouseEvent, MouseEventHandler, ReactNode } from "react";
import { BUTTON_PADDING_X } from "../Button/Button";
import type { ButtonVariant } from "../Button/Button";
import {
  ALONG_DEFORM_WEIGHT,
  createIndicatorPhysics,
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
  SIZE_DAMPING,
  SIZE_STIFFNESS,
  springStep,
} from "./springIndicator";
import type { IndicatorPhysics, IndicatorTarget } from "./springIndicator";
import { cx } from "../../lib/cx";

export type NavLinksOrientation = "horizontal" | "vertical";
export type NavLinksSize = "sm" | "md" | "lg";

export interface NavLinkItem {
  /** Visible text for the link. */
  label: ReactNode;
  /** Destination URL, rendered as a plain `<a href>` -- no router assumed. */
  href: string;
  /** Rendered before the label, sized to match `size` -- same treatment as
   * Button's `leadingIcon`. Effectively required when this list renders
   * with `orientation="vertical"` and may collapse via `iconOnly` (e.g.
   * inside a Sidebar). */
  icon?: ReactNode;
  /** Marks this item as the current page. Applies the active pill treatment
   * and sets `aria-current="page"`. No automatic route-matching is
   * performed -- pass this explicitly per item. */
  active?: boolean;
  /** Removes the item from pointer/keyboard interaction and dims it. */
  disabled?: boolean;
  /** Fires on click, before the native navigation. Call
   * `event.preventDefault()` inside to take over navigation (client-side
   * routing, opening a new tab manually, etc.) or to run analytics. */
  onClick?: (event: MouseEvent<HTMLAnchorElement>) => void;
}

export interface NavCtaItem {
  /** Visible label on the full-size Button, and the accessible name once
   * the CTA row collapses to icon-only controls. */
  label: string;
  /** Icon shown once the CTA row collapses to icon-only controls. */
  icon: ReactNode;
  /** Visual weight, forwarded to the underlying Button/IconButton. */
  variant?: ButtonVariant;
  /** Fires on click, forwarded from the underlying Button/IconButton. */
  onClick?: MouseEventHandler<HTMLButtonElement>;
  /** Removes the action from interaction and dims it. */
  disabled?: boolean;
}

export interface NavLinksProps {
  /** The ordered set of links to render. */
  links: NavLinkItem[];
  /** Row for a desktop nav bar, or stacked column for a mobile menu panel. */
  orientation?: NavLinksOrientation;
  /** Maps to the control-sm/control-md/control-lg tokens from the Sizing foundation. */
  size?: NavLinksSize;
  /** Vertical-only. Collapses each item to an icon-only square matching
   * IconButton's footprint at the same `size`. Labels stay in the DOM
   * (visually hidden) for screen readers. Every link needs an `icon` when
   * this is on. */
  iconOnly?: boolean;
  /** Accessible name for the `<nav>` landmark -- set this when a page has
   * more than one `<nav>` so assistive tech can distinguish them. */
  "aria-label"?: string;
  /** Applied to the outer `<nav>` element. */
  className?: string;
}

const SIZE_CLASSES: Record<NavLinksSize, string> = {
  sm: `h-control-sm rounded-chip ${BUTTON_PADDING_X.sm} text-sm [&_svg]:size-icon-sm`,
  md: `h-control-md rounded-control ${BUTTON_PADDING_X.md} text-base [&_svg]:size-icon-md`,
  lg: `h-control-lg rounded-control ${BUTTON_PADDING_X.lg} text-lg [&_svg]:size-icon-lg`,
};

const ICON_ONLY_CLASSES: Record<NavLinksSize, string> = {
  sm: "h-control-sm w-control-sm justify-center rounded-chip [&_svg]:size-icon-sm",
  md: "h-control-md w-control-md justify-center rounded-control [&_svg]:size-icon-md",
  lg: "h-control-lg w-control-lg justify-center rounded-control [&_svg]:size-icon-lg",
};

const INDICATOR_RADIUS: Record<NavLinksSize, string> = {
  sm: "rounded-chip",
  md: "rounded-control",
  lg: "rounded-control",
};

const GAP_CLASSES: Record<NavLinksSize, string> = {
  sm: "gap-1.5",
  md: "gap-2",
  lg: "gap-2.5",
};

const LIST_ORIENTATION_CLASSES: Record<NavLinksOrientation, string> = {
  horizontal: "flex-row items-center",
  vertical: "flex-col items-stretch",
};

const LINK_ORIENTATION_CLASSES: Record<NavLinksOrientation, string> = {
  horizontal: "justify-center",
  vertical: "w-full justify-start",
};

export const NavLinks = forwardRef<HTMLElement, NavLinksProps>(
  function NavLinks(
    {
      links,
      orientation = "horizontal",
      size = "md",
      iconOnly = false,
      "aria-label": ariaLabel,
      className,
    },
    ref,
  ) {
    const isIconOnly = orientation === "vertical" && iconOnly;
    const listRef = useRef<HTMLUListElement>(null);
    const itemRefs = useRef(new Map<string, HTMLAnchorElement>());
    const hasPositioned = useRef(false);
    const layoutKeyRef = useRef<string | null>(null);
    const [hasIndicator, setHasIndicator] = useState(false);

    const indicatorElRef = useRef<HTMLSpanElement>(null);
    const targetRef = useRef<IndicatorTarget | null>(null);
    const orientationRef = useRef(orientation);
    orientationRef.current = orientation;
    const pendingInstantRef = useRef(false);
    const rafRef = useRef<number | null>(null);
    const lastTimeRef = useRef<number | null>(null);
    const physicsRef = useRef<IndicatorPhysics>(createIndicatorPhysics());

    const applyBoxRect = (el: HTMLSpanElement, target: IndicatorTarget) => {
      el.style.top = `${target.top}px`;
      el.style.left = `${target.left}px`;
      el.style.width = `${target.width}px`;
      el.style.height = `${target.height}px`;
    };

    const applyInstantStyles = (
      el: HTMLSpanElement,
      target: IndicatorTarget,
    ) => {
      applyBoxRect(el, target);
      el.style.transform = "none";
    };

    const resetPhysicsTo = (target: IndicatorTarget) => {
      const p = physicsRef.current;
      p.top = target.top;
      p.topV = 0;
      p.left = target.left;
      p.leftV = 0;
      p.width = target.width;
      p.widthV = 0;
      p.height = target.height;
      p.heightV = 0;
      p.deform = 0;
      p.deformV = 0;
      p.prevSpeed = 0;
    };

    const stopLoop = () => {
      if (rafRef.current != null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      lastTimeRef.current = null;
    };

    const tick = (now: number) => {
      const target = targetRef.current;
      const el = indicatorElRef.current;
      if (!target || !el) {
        rafRef.current = null;
        return;
      }

      const last = lastTimeRef.current ?? now;
      const dt = Math.min((now - last) / 1000, 0.032);
      lastTimeRef.current = now;

      const p = physicsRef.current;
      [p.top, p.topV] = springStep(
        p.top,
        p.topV,
        target.top,
        POSITION_STIFFNESS,
        POSITION_DAMPING,
        dt,
      );
      [p.left, p.leftV] = springStep(
        p.left,
        p.leftV,
        target.left,
        POSITION_STIFFNESS,
        POSITION_DAMPING,
        dt,
      );
      [p.width, p.widthV] = springStep(
        p.width,
        p.widthV,
        target.width,
        SIZE_STIFFNESS,
        SIZE_DAMPING,
        dt,
      );
      [p.height, p.heightV] = springStep(
        p.height,
        p.heightV,
        target.height,
        SIZE_STIFFNESS,
        SIZE_DAMPING,
        dt,
      );

      const isVertical = orientationRef.current === "vertical";
      const primaryV = isVertical ? p.topV : p.leftV;
      const speed = Math.abs(primaryV);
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

      const deform = Math.max(-MAX_SQUASH, Math.min(MAX_STRETCH, p.deform));
      const scaleAlong = 1 + deform * ALONG_DEFORM_WEIGHT;
      const scalePerp = 1 - deform * PERP_DEFORM_WEIGHT;
      const scaleX = isVertical ? scalePerp : scaleAlong;
      const scaleY = isVertical ? scaleAlong : scalePerp;

      const dx = p.left - target.left;
      const dy = p.top - target.top;
      const sx = target.width > 0 ? p.width / target.width : 1;
      const sy = target.height > 0 ? p.height / target.height : 1;
      const pivotX = isVertical
        ? target.width / 2
        : p.travelDirection >= 0
          ? target.width
          : 0;
      const pivotY = isVertical
        ? p.travelDirection >= 0
          ? target.height
          : 0
        : target.height / 2;

      el.style.transform =
        `translate(${dx}px, ${dy}px) scale(${sx}, ${sy}) ` +
        `translate(${pivotX}px, ${pivotY}px) scale(${scaleX}, ${scaleY}) translate(${-pivotX}px, ${-pivotY}px)`;

      const atRest =
        Math.abs(target.top - p.top) < REST_EPSILON_POS &&
        Math.abs(target.left - p.left) < REST_EPSILON_POS &&
        Math.abs(target.width - p.width) < REST_EPSILON_POS &&
        Math.abs(target.height - p.height) < REST_EPSILON_POS &&
        Math.abs(p.topV) < REST_EPSILON_VEL &&
        Math.abs(p.leftV) < REST_EPSILON_VEL &&
        Math.abs(p.widthV) < REST_EPSILON_VEL &&
        Math.abs(p.heightV) < REST_EPSILON_VEL &&
        Math.abs(p.deform) < REST_EPSILON_DEFORM &&
        Math.abs(p.deformV) < REST_EPSILON_DEFORM * 10;

      if (atRest) {
        applyInstantStyles(el, target);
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

    const linksSignature = useMemo(
      () =>
        links
          .map(
            (link) =>
              `${link.href}|${link.active ? 1 : 0}|${link.disabled ? 1 : 0}`,
          )
          .join(","),
      [links],
    );

    useLayoutEffect(() => {
      const listEl = listRef.current;
      if (!listEl) return;

      const layoutKey = `${orientation}|${size}|${iconOnly}`;
      const isLayoutChange =
        layoutKeyRef.current !== null && layoutKeyRef.current !== layoutKey;
      layoutKeyRef.current = layoutKey;

      const measure = () => {
        const activeLink = links.find((link) => link.active && !link.disabled);
        const activeEl = activeLink
          ? itemRefs.current.get(activeLink.href)
          : undefined;

        if (!activeEl) {
          targetRef.current = null;
          stopLoop();
          setHasIndicator(false);
          return;
        }

        const nextTarget: IndicatorTarget = {
          top: activeEl.offsetTop,
          left: activeEl.offsetLeft,
          width: activeEl.offsetWidth,
          height: activeEl.offsetHeight,
        };

        const isFirst = !hasPositioned.current;
        const prevTarget = targetRef.current;
        hasPositioned.current = true;
        targetRef.current = nextTarget;

        if (isFirst || isLayoutChange || prefersReducedMotion()) {
          stopLoop();
          resetPhysicsTo(nextTarget);
          if (indicatorElRef.current) {
            applyInstantStyles(indicatorElRef.current, nextTarget);
          } else {
            pendingInstantRef.current = true;
          }
          setHasIndicator(true);
        } else {
          if (indicatorElRef.current) {
            applyBoxRect(indicatorElRef.current, nextTarget);
          } else {
            pendingInstantRef.current = true;
          }
          const isNewLeg =
            !prevTarget ||
            Math.abs(prevTarget.left - nextTarget.left) > 0.5 ||
            Math.abs(prevTarget.top - nextTarget.top) > 0.5 ||
            Math.abs(prevTarget.width - nextTarget.width) > 0.5 ||
            Math.abs(prevTarget.height - nextTarget.height) > 0.5;
          if (isNewLeg) {
            const prevPrimary =
              orientation === "vertical" ? prevTarget?.top : prevTarget?.left;
            const nextPrimary =
              orientation === "vertical" ? nextTarget.top : nextTarget.left;
            if (prevPrimary != null && nextPrimary !== prevPrimary) {
              physicsRef.current.travelDirection =
                nextPrimary > prevPrimary ? 1 : -1;
            }
          }
          setHasIndicator(true);
          startLoopIfNeeded();
        }
      };

      measure();

      const observer = new ResizeObserver(measure);
      observer.observe(listEl);

      return () => {
        observer.disconnect();
      };
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [linksSignature, orientation, size, iconOnly]);

    useLayoutEffect(() => {
      if (
        hasIndicator &&
        pendingInstantRef.current &&
        indicatorElRef.current &&
        targetRef.current
      ) {
        applyInstantStyles(indicatorElRef.current, targetRef.current);
        pendingInstantRef.current = false;
      }
    }, [hasIndicator]);

    useLayoutEffect(() => stopLoop, []);

    const handleClick = (
      event: MouseEvent<HTMLAnchorElement>,
      link: NavLinkItem,
    ) => {
      if (link.disabled) {
        event.preventDefault();
        return;
      }
      link.onClick?.(event);
    };

    return (
      <nav ref={ref} aria-label={ariaLabel} className={className}>
        <ul
          ref={listRef}
          className={cx(
            "relative flex list-none",
            LIST_ORIENTATION_CLASSES[orientation],
            GAP_CLASSES[size],
          )}
        >
          {hasIndicator && (
            <span
              ref={indicatorElRef}
              aria-hidden
              className={cx(
                "pointer-events-none absolute z-0 bg-surface-selected",
                INDICATOR_RADIUS[size],
              )}
              style={{ willChange: "transform", transformOrigin: "0 0" }}
            />
          )}
          {links.map((link) => (
            <li
              key={link.href}
              className={cx(orientation === "vertical" && "w-full")}
            >
              <a
                ref={(node) => {
                  if (node) itemRefs.current.set(link.href, node);
                  else itemRefs.current.delete(link.href);
                }}
                href={link.href}
                aria-current={link.active ? "page" : undefined}
                aria-disabled={link.disabled || undefined}
                tabIndex={link.disabled ? -1 : undefined}
                onClick={(event) => handleClick(event, link)}
                className={cx(
                  "flex items-center whitespace-nowrap transition-colors duration-rapid ease-standard",
                  "outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                  GAP_CLASSES[size],
                  isIconOnly ? ICON_ONLY_CLASSES[size] : SIZE_CLASSES[size],
                  !isIconOnly && LINK_ORIENTATION_CLASSES[orientation],
                  link.disabled
                    ? "cursor-not-allowed text-foreground-low opacity-disabled"
                    : link.active
                      ? "font-medium text-foreground-high"
                      : "text-foreground-medium hover:bg-overlay-hover hover:text-foreground-high active:bg-overlay-active",
                )}
              >
                {link.icon && (
                  <span className="relative z-10 inline-flex shrink-0">
                    {link.icon}
                  </span>
                )}
                <span className={isIconOnly ? "sr-only" : "relative z-10"}>
                  {link.label}
                </span>
              </a>
            </li>
          ))}
        </ul>
      </nav>
    );
  },
);
