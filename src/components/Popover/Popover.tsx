import {
  cloneElement,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import type {
  MouseEvent as ReactMouseEvent,
  ReactElement,
  ReactNode,
} from "react";
import { cx } from "../../lib/cx";
import "./Popover.css";

export type PopoverPlacement = "top" | "bottom" | "left" | "right";
export type PopoverAlign = "start" | "center" | "end";
export type PopoverTriggerMode = "click" | "hover";

export interface PopoverProps {
  /** The element that opens the popover. Cloned to receive open/close
   * handlers and aria attributes -- must forward the props it's given to
   * its root DOM node (every interactive component in this system does). */
  trigger: ReactElement;
  /** Popover content. Pass a render function to receive a `close` callback
   * for content that decides for itself when to dismiss (forms, multi-step
   * flows). Plain nodes close automatically per `closeOnAction`. */
  children: ReactNode | ((props: { close: () => void }) => ReactNode);
  /** Which side of the trigger the content renders on. */
  placement?: PopoverPlacement;
  /** Alignment along the trigger's cross-axis. */
  align?: PopoverAlign;
  /** "click" toggles on trigger click; "hover" opens/closes on pointer
   * enter/leave, with a short delay so crossing the gap to the content
   * doesn't dismiss it. */
  triggerOn?: PopoverTriggerMode;
  /** Auto-closes when a click lands on an `a`, `button`, or
   * `[role="menuitem"/"option"]` inside the content. Disable for content
   * that manages its own closing via the render-prop `close` callback. */
  closeOnAction?: boolean;
  /** Controlled open state. */
  open?: boolean;
  /** Fires whenever the popover wants to open or close. */
  onOpenChange?: (open: boolean) => void;
  /** Blurs the page behind the content while open (trigger stays sharp) and
   * closes on click of it -- for content that should read as briefly
   * commanding the whole screen (a lightweight modal) rather than a small
   * accessory to the trigger. */
  overlay?: boolean;
  /** Applied to the content panel. */
  className?: string;
  /** Applied to the trigger + content wrapper. */
  wrapperClassName?: string;
  id?: string;
}

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

function getHoverCloseDelay() {
  const raw = getComputedStyle(document.documentElement)
    .getPropertyValue("--transition-duration-rapid")
    .trim();
  const ms = parseFloat(raw);
  return Number.isNaN(ms) ? 150 : ms;
}

function composeHandlers<E>(
  original: ((event: E) => void) | undefined,
  next: (event: E) => void,
) {
  return (event: E) => {
    original?.(event);
    next(event);
  };
}

const PLACEMENT_CLASSES: Record<
  PopoverPlacement,
  Record<PopoverAlign, string>
> = {
  bottom: {
    start: "top-full mt-2 left-0",
    center: "top-full mt-2 left-1/2 -translate-x-1/2",
    end: "top-full mt-2 right-0",
  },
  top: {
    start: "bottom-full mb-2 left-0",
    center: "bottom-full mb-2 left-1/2 -translate-x-1/2",
    end: "bottom-full mb-2 right-0",
  },
  right: {
    start: "left-full ml-2 top-0",
    center: "left-full ml-2 top-1/2 -translate-y-1/2",
    end: "left-full ml-2 bottom-0",
  },
  left: {
    start: "right-full mr-2 top-0",
    center: "right-full mr-2 top-1/2 -translate-y-1/2",
    end: "right-full mr-2 bottom-0",
  },
};

function getTransformOrigin(placement: PopoverPlacement, align: PopoverAlign) {
  const cross: Record<PopoverAlign, string> = {
    start: "left",
    center: "center",
    end: "right",
  };
  const crossVertical: Record<PopoverAlign, string> = {
    start: "top",
    center: "center",
    end: "bottom",
  };

  switch (placement) {
    case "bottom":
      return `top ${cross[align]}`;
    case "top":
      return `bottom ${cross[align]}`;
    case "right":
      return `${crossVertical[align]} left`;
    case "left":
      return `${crossVertical[align]} right`;
  }
}

const CLOSE_ON_ACTION_SELECTOR =
  'a, button, [role="menuitem"], [role="option"]';

export function Popover({
  trigger,
  children,
  placement = "bottom",
  align = "start",
  triggerOn = "click",
  closeOnAction = true,
  open,
  onOpenChange,
  overlay = false,
  className,
  wrapperClassName,
  id,
}: PopoverProps) {
  const generatedId = useId();
  const contentId = id ?? generatedId;

  const isControlled = open !== undefined;
  const [internalOpen, setInternalOpen] = useState(false);
  const isOpen = isControlled ? open : internalOpen;

  const [isMounted, setIsMounted] = useState(false);
  const [isClosing, setIsClosing] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const hoverTimeoutRef = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );
  const previouslyFocusedRef = useRef<HTMLElement | null>(null);

  const setOpen = useCallback(
    (next: boolean) => {
      if (!isControlled) setInternalOpen(next);
      onOpenChange?.(next);
    },
    [isControlled, onOpenChange],
  );

  const close = useCallback(() => setOpen(false), [setOpen]);

  useEffect(() => {
    if (isOpen) {
      setIsClosing(false);
      setIsMounted(true);
      if (overlay) {
        previouslyFocusedRef.current = document.activeElement as HTMLElement | null;
      }
    } else {
      setIsClosing(true);
    }
  }, [isOpen, overlay]);

  useEffect(() => {
    if (!overlay || !isOpen || !isMounted) return;

    const content = contentRef.current;
    if (!content) return;
    const first = content.querySelector<HTMLElement>(FOCUSABLE_SELECTOR);
    (first ?? content).focus();
  }, [overlay, isOpen, isMounted]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        return;
      }

      if (event.key !== "Tab" || !overlay) return;
      const content = contentRef.current;
      if (!content) return;
      const focusable = Array.from(
        content.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
      );
      if (focusable.length === 0) {
        event.preventDefault();
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, overlay, setOpen]);

  useEffect(() => {
    if (!isOpen || triggerOn !== "click") return;

    const handlePointerDown = (event: globalThis.MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handlePointerDown);
    return () => document.removeEventListener("mousedown", handlePointerDown);
  }, [isOpen, triggerOn, setOpen]);

  useEffect(() => {
    return () => clearTimeout(hoverTimeoutRef.current);
  }, []);

  const handleHoverEnter = () => {
    clearTimeout(hoverTimeoutRef.current);
    setOpen(true);
  };

  const handleHoverLeave = () => {
    clearTimeout(hoverTimeoutRef.current);
    hoverTimeoutRef.current = setTimeout(
      () => setOpen(false),
      getHoverCloseDelay(),
    );
  };

  const handleContentClick = (event: ReactMouseEvent<HTMLDivElement>) => {
    if (!closeOnAction) return;
    if ((event.target as HTMLElement).closest(CLOSE_ON_ACTION_SELECTOR)) {
      setOpen(false);
    }
  };

  const triggerElementProps = trigger.props as {
    onClick?: (event: ReactMouseEvent<HTMLElement>) => void;
    onMouseEnter?: (event: ReactMouseEvent<HTMLElement>) => void;
    onMouseLeave?: (event: ReactMouseEvent<HTMLElement>) => void;
  };

  const triggerProps: Record<string, unknown> = {
    "aria-haspopup": "true",
    "aria-expanded": isOpen,
    "aria-controls": contentId,
  };

  if (triggerOn === "click") {
    triggerProps.onClick = composeHandlers(triggerElementProps.onClick, () =>
      setOpen(!isOpen),
    );
  } else {
    triggerProps.onMouseEnter = composeHandlers(
      triggerElementProps.onMouseEnter,
      handleHoverEnter,
    );
    triggerProps.onMouseLeave = composeHandlers(
      triggerElementProps.onMouseLeave,
      handleHoverLeave,
    );
  }

  const content =
    typeof children === "function" ? children({ close }) : children;

  return (
    <div
      ref={containerRef}
      className={cx("relative inline-flex", wrapperClassName)}
      onMouseEnter={triggerOn === "hover" ? handleHoverEnter : undefined}
      onMouseLeave={triggerOn === "hover" ? handleHoverLeave : undefined}
    >
      <span className={overlay ? "relative z-popover inline-flex" : "contents"}>
        {cloneElement(trigger, triggerProps)}
      </span>
      {isMounted && overlay && (
        <div
          aria-hidden="true"
          onClick={() => setOpen(false)}
          className={cx(
            isClosing ? "popover-overlay-exit" : "popover-overlay-enter",
            "fixed inset-0 z-overlay backdrop-blur-md",
          )}
        />
      )}
      {isMounted && (
        <div
          ref={contentRef}
          id={contentId}
          role={overlay ? "dialog" : undefined}
          aria-modal={overlay ? true : undefined}
          tabIndex={overlay ? -1 : undefined}
          onAnimationEnd={() => {
            if (isClosing) {
              setIsMounted(false);
              if (overlay) previouslyFocusedRef.current?.focus();
            }
          }}
          onClick={handleContentClick}
          style={{ transformOrigin: getTransformOrigin(placement, align) }}
          className={cx(
            isClosing ? "popover-exit" : "popover-enter",
            "absolute z-popover rounded-panel border border-border bg-raised p-2",
            PLACEMENT_CLASSES[placement][align],
            className,
          )}
        >
          {content}
        </div>
      )}
    </div>
  );
}
