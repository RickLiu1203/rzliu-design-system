import { forwardRef, useRef } from "react";
import type {
  ForwardedRef,
  ForwardRefExoticComponent,
  HTMLAttributes,
  ImgHTMLAttributes,
  MouseEvent as ReactMouseEvent,
  ReactNode,
  RefAttributes,
} from "react";
import { cx } from "../../lib/cx";

const MAX_TILT_DEG = 4;

function setRef<T>(ref: ForwardedRef<T>, value: T | null) {
  if (typeof ref === "function") {
    ref(value);
  } else if (ref) {
    ref.current = value;
  }
}

export type CardPadding = "sm" | "md" | "lg";

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  /** Anything -- compose with `Card.Image` / `Card.Header` / `Card.Body` /
   * `Card.Footer`, or pass arbitrary children directly. The root contributes
   * no padding of its own; each subcomponent owns its own spacing so any
   * subset of them composes without gaps or doubled-up padding. */
  children: ReactNode;
  /** Tilts the card toward the cursor position on hover. Off by default. */
  tiltOnHover?: boolean;
}

export interface CardSectionProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  /** Maps to the sm/md/lg padding scale shared across Header/Body/Footer. */
  padding?: CardPadding;
}

export interface CardHeaderProps extends CardSectionProps {
  /** Adds a bottom border separating the header from what follows. */
  divider?: boolean;
}

export interface CardFooterProps extends CardSectionProps {
  /** Adds a top border separating the footer from what precedes it. */
  divider?: boolean;
}

export interface CardImageProps
  extends Omit<ImgHTMLAttributes<HTMLImageElement>, "src" | "alt"> {
  src: string;
  alt: string;
  /** CSS `aspect-ratio` value, e.g. "16/9", "4/3", "1/1". */
  aspectRatio?: string;
}

const PADDING_CLASSES: Record<CardPadding, string> = {
  sm: "p-4",
  md: "p-5",
  lg: "p-6",
};

const CardBase = forwardRef<HTMLDivElement, CardProps>(function Card(
  {
    className,
    children,
    style,
    tiltOnHover = false,
    onMouseMove,
    onMouseLeave,
    ...props
  },
  ref,
) {
  const nodeRef = useRef<HTMLDivElement | null>(null);

  function handleMouseMove(event: ReactMouseEvent<HTMLDivElement>) {
    const node = nodeRef.current;
    if (
      node &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      const rect = node.getBoundingClientRect();
      const offsetX = (event.clientX - rect.left) / rect.width - 0.5;
      const offsetY = (event.clientY - rect.top) / rect.height - 0.5;
      node.style.transition = "transform 75ms ease-out";
      node.style.setProperty(
        "--card-tilt-x",
        `${(-offsetY * MAX_TILT_DEG).toFixed(2)}deg`,
      );
      node.style.setProperty(
        "--card-tilt-y",
        `${(offsetX * MAX_TILT_DEG).toFixed(2)}deg`,
      );
    }
    onMouseMove?.(event);
  }

  function handleMouseLeave(event: ReactMouseEvent<HTMLDivElement>) {
    const node = nodeRef.current;
    if (node) {
      node.style.transition = "transform 300ms ease-out";
      node.style.setProperty("--card-tilt-x", "0deg");
      node.style.setProperty("--card-tilt-y", "0deg");
    }
    onMouseLeave?.(event);
  }

  return (
    <div
      ref={(node) => {
        nodeRef.current = node;
        setRef(ref, node);
      }}
      onMouseMove={tiltOnHover ? handleMouseMove : onMouseMove}
      onMouseLeave={tiltOnHover ? handleMouseLeave : onMouseLeave}
      style={
        tiltOnHover
          ? {
              transform:
                "perspective(800px) rotateX(var(--card-tilt-x, 0deg)) rotateY(var(--card-tilt-y, 0deg))",
              ...style,
            }
          : style
      }
      className={cx(
        "overflow-hidden rounded-panel border border-border bg-surface",
        tiltOnHover && "transform-3d",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
});

export const CardImage = forwardRef<HTMLImageElement, CardImageProps>(
  function CardImage(
    { src, alt, aspectRatio = "16/9", className, style, ...props },
    ref,
  ) {
    return (
      <img
        ref={ref}
        src={src}
        alt={alt}
        style={{ aspectRatio, ...style }}
        className={cx("w-full object-cover", className)}
        {...props}
      />
    );
  },
);

export const CardHeader = forwardRef<HTMLDivElement, CardHeaderProps>(
  function CardHeader(
    { children, padding = "md", divider = true, className, ...props },
    ref,
  ) {
    return (
      <div
        ref={ref}
        className={cx(
          "flex items-center justify-between gap-3",
          PADDING_CLASSES[padding],
          divider && "border-b border-border",
          className,
        )}
        {...props}
      >
        {children}
      </div>
    );
  },
);

export const CardBody = forwardRef<HTMLDivElement, CardSectionProps>(
  function CardBody({ children, padding = "md", className, ...props }, ref) {
    return (
      <div
        ref={ref}
        className={cx(PADDING_CLASSES[padding], className)}
        {...props}
      >
        {children}
      </div>
    );
  },
);

export const CardFooter = forwardRef<HTMLDivElement, CardFooterProps>(
  function CardFooter(
    { children, padding = "md", divider = true, className, ...props },
    ref,
  ) {
    return (
      <div
        ref={ref}
        className={cx(
          "flex flex-wrap items-center gap-2",
          PADDING_CLASSES[padding],
          divider && "border-t border-border",
          className,
        )}
        {...props}
      >
        {children}
      </div>
    );
  },
);

interface CardComponent
  extends ForwardRefExoticComponent<
    CardProps & RefAttributes<HTMLDivElement>
  > {
  Image: typeof CardImage;
  Header: typeof CardHeader;
  Body: typeof CardBody;
  Footer: typeof CardFooter;
}

export const Card = CardBase as CardComponent;
Card.Image = CardImage;
Card.Header = CardHeader;
Card.Body = CardBody;
Card.Footer = CardFooter;
