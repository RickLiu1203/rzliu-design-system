import {
  forwardRef,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { MouseEventHandler, ReactNode } from "react";
import { Menu } from "lucide-react";
import { NavLinks } from "../NavLinks/NavLinks";
import type { NavLinkItem } from "../NavLinks/NavLinks";
import { Button } from "../Button/Button";
import type { ButtonVariant } from "../Button/Button";
import { IconButton } from "../IconButton/IconButton";
import { Popover } from "../Popover/Popover";
import { cx } from "../../lib/cx";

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

type NavStage = "expanded" | "linksCollapsed" | "iconsCollapsed";

export type NavLinksPosition = "center" | "left" | "right";

const GRID_TEMPLATE_CLASSES: Record<NavLinksPosition, string> = {
  center: "grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]",
  left: "grid-cols-[auto_auto_minmax(0,1fr)]",
  right: "grid-cols-[minmax(0,1fr)_auto_auto]",
};

export interface NavbarProps {
  /** Rendered in the left slot -- typically a wordmark or logo mark. */
  logo: ReactNode;
  /** Navigation links, rendered via NavLinks. Moves into the menu dropdown
   * once the row no longer has room for them. Omit entirely for a
   * logo + actions navbar with no link row. */
  links?: NavLinkItem[];
  /** Where the link row sits in the expanded layout: centered between the
   * logo and actions, hugging the logo with a gap, or hugging the actions
   * with a gap. */
  linksPosition?: NavLinksPosition;
  /** Right-aligned call-to-action row. Renders as full Buttons, then
   * collapses to icon-only controls once the row no longer has room for
   * the full-size labels. */
  actions?: NavCtaItem[];
  /** Accessible name for the `<nav>` landmark. */
  "aria-label"?: string;
  /** Applied to the outer `<nav>` element. */
  className?: string;
}

export const Navbar = forwardRef<HTMLElement, NavbarProps>(function Navbar(
  {
    logo,
    links = [],
    linksPosition = "center",
    actions = [],
    "aria-label": ariaLabel = "Main",
    className,
  },
  ref,
) {
  const menuId = useId();
  const hasLinks = links.length > 0;
  const [stage, setStage] = useState<NavStage>("expanded");
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const rowRef = useRef<HTMLDivElement>(null);
  const logoRef = useRef<HTMLDivElement>(null);
  const actionsRowRef = useRef<HTMLDivElement>(null);
  const measureLinksRef = useRef<HTMLDivElement>(null);
  const measureActionsFullRef = useRef<HTMLDivElement>(null);
  const measureMenuRef = useRef<HTMLDivElement>(null);
  const measureBufferRef = useRef<HTMLDivElement>(null);

  const navSignature = useMemo(
    () =>
      links.map((link) => link.label).join("|") +
      "::" +
      actions.map((action) => action.label).join("|"),
    [links, actions],
  );

  useLayoutEffect(() => {
    const row = rowRef.current;
    const logoEl = logoRef.current;
    const actionsRowEl = actionsRowRef.current;
    const linksClone = measureLinksRef.current;
    const actionsFullClone = measureActionsFullRef.current;
    const menuClone = measureMenuRef.current;
    const bufferEl = measureBufferRef.current;
    if (
      !row ||
      !logoEl ||
      !actionsRowEl ||
      !linksClone ||
      !actionsFullClone ||
      !menuClone ||
      !bufferEl
    ) {
      return;
    }

    const measure = () => {
      const rowStyle = getComputedStyle(row);
      const rowGap = parseFloat(rowStyle.columnGap) || 0;
      const slotGap = parseFloat(getComputedStyle(actionsRowEl).columnGap) || 0;
      const breathingRoom = bufferEl.getBoundingClientRect().width;
      const available =
        row.clientWidth -
        parseFloat(rowStyle.paddingLeft) -
        parseFloat(rowStyle.paddingRight) -
        breathingRoom;

      const logoWidth = logoEl.getBoundingClientRect().width;
      const linksWidth = linksClone.getBoundingClientRect().width;
      const actionsFullWidth = actionsFullClone.getBoundingClientRect().width;
      const menuWidth = menuClone.getBoundingClientRect().width;

      if (!hasLinks) {
        const expandedNeeds = logoWidth + rowGap + actionsFullWidth;
        setStage(expandedNeeds <= available ? "expanded" : "iconsCollapsed");
        return;
      }

      const expandedNeeds =
        logoWidth + rowGap + linksWidth + rowGap + actionsFullWidth;
      const linksCollapsedNeeds =
        logoWidth + rowGap + actionsFullWidth + slotGap + menuWidth;

      if (expandedNeeds <= available) {
        setStage("expanded");
      } else if (linksCollapsedNeeds <= available) {
        setStage("linksCollapsed");
      } else {
        setStage("iconsCollapsed");
      }
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(row);
    document.fonts?.ready.then(measure).catch(() => {});

    return () => observer.disconnect();
  }, [navSignature, hasLinks]);

  useEffect(() => {
    if (stage === "expanded") setIsMenuOpen(false);
  }, [stage]);

  return (
    <nav
      ref={ref}
      aria-label={ariaLabel}
      className={cx("sticky top-0 z-sticky w-full", className)}
    >
      <div
        ref={rowRef}
        className={cx(
          "grid w-full items-center gap-6 px-page-x py-page-y",
          GRID_TEMPLATE_CLASSES[linksPosition],
        )}
      >
        <div
          ref={logoRef}
          className="col-start-1 flex items-center justify-self-start"
        >
          {logo}
        </div>

        {hasLinks && stage === "expanded" && (
          <NavLinks
            links={links}
            orientation="horizontal"
            size="sm"
            className="col-start-2"
          />
        )}

        <div
          ref={actionsRowRef}
          className="col-start-3 flex items-center justify-self-end gap-3"
        >
          {stage !== "iconsCollapsed" &&
            actions.map((action) => (
              <Button
                key={action.label}
                variant={action.variant ?? "solid"}
                size="sm"
                onClick={action.onClick}
                disabled={action.disabled}
              >
                {action.label}
              </Button>
            ))}
          {stage === "iconsCollapsed" &&
            actions.map((action) => (
              <IconButton
                key={action.label}
                variant={action.variant ?? "solid"}
                size="sm"
                icon={action.icon}
                aria-label={action.label}
                onClick={action.onClick}
                disabled={action.disabled}
              />
            ))}

          {hasLinks && stage !== "expanded" && (
            <Popover
              id={menuId}
              placement="bottom"
              align="end"
              className="w-64"
              open={isMenuOpen}
              onOpenChange={setIsMenuOpen}
              overlay
              trigger={
                <IconButton
                  variant="secondary"
                  size="sm"
                  icon={<Menu />}
                  aria-label={isMenuOpen ? "Close menu" : "Open menu"}
                />
              }
            >
              <NavLinks links={links} orientation="vertical" size="sm" />
            </Popover>
          )}
        </div>
      </div>

      <div
        inert
        aria-hidden="true"
        className="absolute left-0 top-0 h-0 w-0 overflow-hidden"
      >
        <div ref={measureLinksRef} className="flex w-max">
          <NavLinks links={links} orientation="horizontal" size="sm" />
        </div>
        <div
          ref={measureActionsFullRef}
          className="flex w-max items-center gap-3"
        >
          {actions.map((action) => (
            <Button
              key={action.label}
              variant={action.variant ?? "solid"}
              size="sm"
            >
              {action.label}
            </Button>
          ))}
        </div>
        <div ref={measureBufferRef} className="w-32" />
        <div ref={measureMenuRef} className="flex w-max items-center">
          <IconButton
            variant="secondary"
            size="sm"
            icon={<Menu />}
            aria-label="Open menu"
          />
        </div>
      </div>
    </nav>
  );
});
