import { forwardRef, useLayoutEffect, useRef, useState } from "react";
import type { ForwardedRef, ReactNode } from "react";
import { ChevronLeft } from "lucide-react";
import { NavLinks } from "../NavLinks/NavLinks";
import type { NavLinkItem, NavCtaItem } from "../NavLinks/NavLinks";
import { Button } from "../Button/Button";
import { IconButton } from "../IconButton/IconButton";
import { cx } from "../../lib/cx";
import { readCssNumber } from "../../lib/readCssNumber";
import {
  MAX_FRAME_DT,
  REST_EPSILON_POS,
  REST_EPSILON_VEL,
  WIDTH_DAMPING,
  WIDTH_STIFFNESS,
  prefersReducedMotion,
  springStep,
} from "./sidebarPhysics";

function setRef<T>(ref: ForwardedRef<T>, value: T | null) {
  if (typeof ref === "function") {
    ref(value);
  } else if (ref) {
    ref.current = value;
  }
}

export interface SidebarProps {
  /** Rendered in the header slot when expanded -- typically a full
   * wordmark. */
  logo: ReactNode;
  /** Rendered in the header slot when collapsed -- typically just the mark,
   * sized to fit the icon rail. Falls back to `logo` (clipped) if omitted. */
  collapsedLogo?: ReactNode;
  /** Navigation links, rendered via NavLinks in vertical orientation. Every
   * link needs an `icon` -- the rail can collapse to icon-only. */
  links: NavLinkItem[];
  /** Bottom-anchored call-to-action row. Renders as full-width Buttons,
   * then collapses to centered IconButtons alongside the rail. */
  actions?: NavCtaItem[];
  /** Renders a built-in collapse/expand notch on the edge of the sidebar.
   * Off by default -- `collapsed`/`onCollapsedChange` still work without it
   * if a consumer drives the state from elsewhere. */
  collapsible?: boolean;
  /** Controlled collapsed state. */
  collapsed?: boolean;
  /** Initial collapsed state for uncontrolled usage. */
  defaultCollapsed?: boolean;
  /** Fires whenever the sidebar wants to collapse or expand. */
  onCollapsedChange?: (collapsed: boolean) => void;
  /** Accessible name for the `<aside>` landmark. */
  "aria-label"?: string;
  /** Applied to the outer `<aside>` element. */
  className?: string;
}

export const Sidebar = forwardRef<HTMLElement, SidebarProps>(function Sidebar(
  {
    logo,
    collapsedLogo,
    links,
    actions = [],
    collapsible = false,
    collapsed,
    defaultCollapsed = false,
    onCollapsedChange,
    "aria-label": ariaLabel = "Sidebar",
    className,
  },
  ref,
) {
  const isControlled = collapsed !== undefined;
  const [internalCollapsed, setInternalCollapsed] = useState(defaultCollapsed);
  const isCollapsed = isControlled ? collapsed : internalCollapsed;

  const toggleCollapsed = () => {
    const next = !isCollapsed;
    if (!isControlled) setInternalCollapsed(next);
    onCollapsedChange?.(next);
  };

  const nodeRef = useRef<HTMLElement | null>(null);
  const hasMounted = useRef(false);
  const widthRef = useRef(0);
  const widthVRef = useRef(0);
  const targetWidthRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number | null>(null);

  const stopLoop = () => {
    if (rafRef.current != null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    lastTimeRef.current = null;
  };

  const tick = (now: number) => {
    const node = nodeRef.current;
    if (!node) {
      rafRef.current = null;
      return;
    }

    const last = lastTimeRef.current ?? now;
    const dt = Math.min((now - last) / 1000, MAX_FRAME_DT);
    lastTimeRef.current = now;

    const target = targetWidthRef.current;
    const [nextWidth, nextV] = springStep(
      widthRef.current,
      widthVRef.current,
      target,
      WIDTH_STIFFNESS,
      WIDTH_DAMPING,
      dt,
    );
    widthRef.current = nextWidth;
    widthVRef.current = nextV;
    node.style.width = `${nextWidth}px`;

    const atRest =
      Math.abs(target - nextWidth) < REST_EPSILON_POS &&
      Math.abs(nextV) < REST_EPSILON_VEL;

    if (atRest) {
      node.style.width = `${target}px`;
      widthRef.current = target;
      widthVRef.current = 0;
      rafRef.current = null;
      lastTimeRef.current = null;
    } else {
      rafRef.current = requestAnimationFrame(tick);
    }
  };

  useLayoutEffect(() => {
    const node = nodeRef.current;
    if (!node) return;

    const spacing = readCssNumber("--spacing", 4);
    const target = spacing * (isCollapsed ? 16 : 60);
    targetWidthRef.current = target;

    const isFirst = !hasMounted.current;
    hasMounted.current = true;

    if (isFirst || prefersReducedMotion()) {
      stopLoop();
      widthRef.current = target;
      widthVRef.current = 0;
      node.style.width = `${target}px`;
      return;
    }

    if (rafRef.current == null) {
      lastTimeRef.current = null;
      rafRef.current = requestAnimationFrame(tick);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isCollapsed]);

  useLayoutEffect(() => stopLoop, []);

  return (
    <aside
      ref={(node) => {
        nodeRef.current = node;
        setRef(ref, node);
      }}
      aria-label={ariaLabel}
      className={cx(
        "relative flex h-full shrink-0 flex-col border-r border-border bg-surface",
        isCollapsed ? "w-16" : "w-60",
        className,
      )}
    >
      <div
        className={cx(
          "flex items-center overflow-hidden py-3",
          isCollapsed ? "px-3" : "px-7.5",
        )}
      >
        <span
          className={cx(
            "flex h-control-md items-center [&_svg]:size-icon-md",
            isCollapsed && "w-control-md justify-center",
          )}
        >
          {isCollapsed && collapsedLogo ? collapsedLogo : logo}
        </span>
      </div>

      <NavLinks
        links={links}
        orientation="vertical"
        iconOnly={isCollapsed}
        className="flex-1 overflow-y-auto overflow-x-hidden px-3"
      />

      {actions.length > 0 && (
        <div className="flex flex-col gap-2 p-3">
          {actions.map((action) =>
            isCollapsed ? (
              <IconButton
                key={action.label}
                variant={action.variant ?? "solid"}
                icon={action.icon}
                aria-label={action.label}
                onClick={action.onClick}
                disabled={action.disabled}
              />
            ) : (
              <Button
                key={action.label}
                variant={action.variant ?? "solid"}
                leadingIcon={action.icon}
                onClick={action.onClick}
                disabled={action.disabled}
                align="leading"
                fullWidth
              >
                {action.label}
              </Button>
            ),
          )}
        </div>
      )}

      {collapsible && (
        <button
          type="button"
          onClick={toggleCollapsed}
          aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          className={cx(
            "absolute top-1/2 right-0 z-dropdown flex size-control-xs -translate-y-1/2 translate-x-1/2 items-center justify-center rounded-full border border-border bg-surface text-foreground-medium",
            "transition-colors duration-rapid ease-standard hover:bg-overlay-hover hover:text-foreground-high",
            "outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          )}
        >
          <ChevronLeft
            className={cx(
              "size-icon-sm transition-transform duration-normal ease-standard",
              isCollapsed && "rotate-180",
            )}
          />
        </button>
      )}
    </aside>
  );
});
