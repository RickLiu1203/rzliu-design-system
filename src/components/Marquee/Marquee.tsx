import {
  cloneElement,
  forwardRef,
  isValidElement,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type {
  CSSProperties,
  ForwardedRef,
  HTMLAttributes,
  ReactElement,
  RefAttributes,
} from "react";
import { cx } from "../../lib/cx";
import { Card } from "../Card/Card";
import type { CardProps } from "../Card/Card";
import {
  EDGE_FADE_WIDTH_LG,
  EDGE_FADE_WIDTH_MD,
  EDGE_FADE_WIDTH_SM,
  VELOCITY_FAST,
  VELOCITY_NORMAL,
  VELOCITY_SLOW,
  prefersReducedMotion,
} from "./marqueePhysics";
import "./Marquee.css";

function setRef<T>(ref: ForwardedRef<T>, value: T | null) {
  if (typeof ref === "function") {
    ref(value);
  } else if (ref) {
    ref.current = value;
  }
}

export type MarqueeDirection = "left" | "right";
export type MarqueeSpeed = "slow" | "normal" | "fast";
export type MarqueeGap = "sm" | "md" | "lg";
export type MarqueeEdgeFade = "none" | "sm" | "md" | "lg";

export interface MarqueeProps<T> extends Omit<
  HTMLAttributes<HTMLDivElement>,
  "children"
> {
  /** The data set driving the strip -- order in is scroll order. */
  items: T[];
  /** Called once per item. Must return a `Card` -- throws in development if
   * it doesn't, since every card in the strip is expected to share the same
   * structure and only differ by data. */
  renderItem: (item: T, index: number) => ReactElement<CardProps, typeof Card>;
  /** Which way the strip scrolls. */
  direction?: MarqueeDirection;
  /** Constant scroll velocity, not a fixed loop duration -- pacing per card
   * stays consistent regardless of how many items are passed in. */
  speed?: MarqueeSpeed;
  /** Space between cards. Mirrors CardPadding's sm/md/lg scale. */
  gap?: MarqueeGap;
  /** Pauses the loop while the pointer is over the strip. */
  pauseOnHover?: boolean;
  /** Width of the fade applied to cards at the left/right edges, or "none"
   * to disable it. */
  edgeFade?: MarqueeEdgeFade;
}

const VELOCITY_BY_SPEED: Record<MarqueeSpeed, number> = {
  slow: VELOCITY_SLOW,
  normal: VELOCITY_NORMAL,
  fast: VELOCITY_FAST,
};

const GAP_CLASSES: Record<MarqueeGap, string> = {
  sm: "gap-1.5",
  md: "gap-3.5",
  lg: "gap-5.5",
};

const EDGE_FADE_WIDTH: Record<MarqueeEdgeFade, number | undefined> = {
  none: undefined,
  sm: EDGE_FADE_WIDTH_SM,
  md: EDGE_FADE_WIDTH_MD,
  lg: EDGE_FADE_WIDTH_LG,
};

const MarqueeBase = forwardRef(function Marquee<T>(
  {
    items,
    renderItem,
    direction = "left",
    speed = "normal",
    gap = "md",
    pauseOnHover = true,
    edgeFade = "md",
    className,
    ...props
  }: MarqueeProps<T>,
  ref: ForwardedRef<HTMLDivElement>,
) {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const measureRef = useRef<HTMLDivElement | null>(null);
  const [containerWidth, setContainerWidth] = useState(0);
  const [setWidth, setSetWidth] = useState(0);
  const [reduceMotion] = useState(prefersReducedMotion);

  const renderedItems = useMemo(() => {
    return items.map((item, index) => {
      const element = renderItem(item, index);
      if (process.env.NODE_ENV !== "production") {
        if (!isValidElement(element) || element.type !== Card) {
          throw new Error(
            `Marquee: renderItem must return a <Card>, but item at index ${index} did not.`,
          );
        }
      }
      return element;
    });
  }, [items, renderItem]);

  useEffect(() => {
    if (reduceMotion) return;
    const wrapper = wrapperRef.current;
    const measure = measureRef.current;
    if (!wrapper || !measure) return;

    const wrapperObserver = new ResizeObserver(([entry]) => {
      setContainerWidth(entry.contentRect.width);
    });
    const measureObserver = new ResizeObserver(([entry]) => {
      setSetWidth(entry.contentRect.width);
    });
    wrapperObserver.observe(wrapper);
    measureObserver.observe(measure);
    return () => {
      wrapperObserver.disconnect();
      measureObserver.disconnect();
    };
  }, [reduceMotion, renderedItems, gap]);

  const velocity = VELOCITY_BY_SPEED[speed];
  const repeatCount =
    setWidth > 0 ? Math.max(2, Math.ceil((containerWidth * 2) / setWidth)) : 2;
  const durationSeconds = setWidth > 0 ? setWidth / velocity : 0;
  const animationReady = !reduceMotion && durationSeconds > 0;

  const trackChildren = useMemo(() => {
    if (reduceMotion) {
      return renderedItems.map((element, index) =>
        cloneElement(element, { key: `item-${index}` }),
      );
    }
    return Array.from({ length: repeatCount }, (_, setIndex) =>
      renderedItems.map((element, index) =>
        cloneElement(element, {
          key: `${setIndex}-${index}`,
          ...(setIndex > 0 ? { inert: true, "aria-hidden": true } : {}),
        }),
      ),
    ).flat();
  }, [renderedItems, repeatCount, reduceMotion]);

  const fadeWidth = EDGE_FADE_WIDTH[edgeFade];

  return (
    <div
      ref={(node) => {
        wrapperRef.current = node;
        setRef(ref, node);
      }}
      data-pause-on-hover={pauseOnHover ? "true" : undefined}
      className={cx("marquee-wrapper relative overflow-hidden", className)}
      {...props}
    >
      <div
        className={cx(fadeWidth !== undefined && "marquee-fade")}
        style={
          fadeWidth !== undefined
            ? ({ "--marquee-fade-width": `${fadeWidth}%` } as CSSProperties)
            : undefined
        }
      >
        {!reduceMotion && (
          <div
            ref={measureRef}
            aria-hidden="true"
            className={cx(
              "pointer-events-none invisible absolute flex items-stretch",
              GAP_CLASSES[gap],
            )}
          >
            {renderedItems.map((element, index) =>
              cloneElement(element, { key: `measure-${index}` }),
            )}
          </div>
        )}

        <div
          className={cx(
            "flex w-max items-stretch",
            GAP_CLASSES[gap],
            animationReady && "marquee-track",
          )}
          data-direction={direction}
          style={
            {
              "--marquee-duration": `${durationSeconds}s`,
              "--marquee-repeat-count": repeatCount,
            } as CSSProperties
          }
        >
          {trackChildren}
        </div>
      </div>
    </div>
  );
});

export const Marquee = MarqueeBase as <T>(
  props: MarqueeProps<T> & RefAttributes<HTMLDivElement>,
) => ReactElement | null;
