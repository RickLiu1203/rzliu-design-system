import {
  forwardRef,
  memo,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { ForwardedRef, HTMLAttributes, PointerEvent } from "react";
import { cx } from "../../lib/cx";

export type SparklineStrokeWidth = "sm" | "md" | "lg";

export interface SparklineProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  "children"
> {
  /** Series of values plotted left-to-right, oldest first. Fewer than two
   * points renders an empty chart -- there's no line to draw. */
  data: number[];
  /** Any CSS color -- a design token `var()` (including status tokens like
   * `var(--color-success)`/`var(--color-error)`, same as any other color) or
   * a raw value. Pass `var(--color-foreground-high)` for a plain
   * high-contrast look. Sparkline draws a single series, so unlike BarChart
   * there's no `accentTo` -- the line, area, and end dot all render in this
   * one flat color, never a gradient or fade. */
  accent: string;
  /** Maps to the --chart-stroke-sm/md/lg tokens from the Charts foundation. */
  strokeWidth?: SparklineStrokeWidth;
  /** Fills the area under the line with a low-opacity wash of the current
   * text color. */
  showArea?: boolean;
  /** Marks the last data point with a filled dot, so the current value reads
   * at a glance without a visible axis. */
  showEndDot?: boolean;
  /** Shows a crosshair and a value tooltip that follow the pointer, snapped
   * to the nearest data point. Mouse-only -- there's no keyboard equivalent
   * yet, so don't rely on it to expose information unavailable elsewhere. */
  interactive?: boolean;
  /** Draws the chart in left-to-right on mount, via a clip sweep so the
   * reveal tracks x-position evenly regardless of curve shape (unlike a
   * stroke-dashoffset reveal, which follows arc length and visibly
   * speeds up/slows down on a wiggly line). Uses the Motion foundation's
   * slow duration and standard easing. Plays once per mount -- toggling
   * this later doesn't replay it. */
  animate?: boolean;
  /** Accessible name read by screen readers, e.g. "Revenue trend, last 30
   * days". Renders as decorative (aria-hidden) when omitted, since an
   * unlabeled image role is worse than no role at all for assistive tech. */
  "aria-label"?: string;
}

let strokeWidthPxCache: Record<SparklineStrokeWidth, number> | null = null;

function getStrokeWidthPx(strokeWidth: SparklineStrokeWidth): number {
  if (!strokeWidthPxCache) {
    const rootStyle = getComputedStyle(document.documentElement);
    const readPx = (token: string, fallback: number) =>
      parseFloat(rootStyle.getPropertyValue(token)) || fallback;
    strokeWidthPxCache = {
      sm: readPx("--chart-stroke-sm", 1.5),
      md: readPx("--chart-stroke-md", 2.5),
      lg: readPx("--chart-stroke-lg", 3.5),
    };
  }
  return strokeWidthPxCache[strokeWidth];
}

const STROKE_WIDTH_VAR: Record<SparklineStrokeWidth, string> = {
  sm: "var(--chart-stroke-sm)",
  md: "var(--chart-stroke-md)",
  lg: "var(--chart-stroke-lg)",
};

const PADDING_STROKE_MULTIPLIER = 1.5;
const DOT_RADIUS_STROKE_MULTIPLIER = 1.5;

const DEFAULT_SIZE_CLASSES = "h-8 w-32";
const DEFAULT_BOX = { width: 128, height: 32 };
const DEFAULT_TOOLTIP_SIZE = { width: 0, height: 0 };
const TOOLTIP_OFFSET = 8;
const TOOLTIP_TRANSFORM = `translateY(calc(-100% - ${TOOLTIP_OFFSET}px))`;

interface SparklineGeometry {
  points: [number, number][];
  line: string;
  area: string;
}

function setRef<T>(ref: ForwardedRef<T>, value: T | null) {
  if (typeof ref === "function") ref(value);
  else if (ref) ref.current = value;
}

function useMeasuredBox(nodeRef: React.RefObject<HTMLDivElement | null>) {
  const [box, setBox] = useState(DEFAULT_BOX);
  const [isMeasured, setIsMeasured] = useState(false);

  useLayoutEffect(() => {
    const node = nodeRef.current;
    if (!node) return;

    const rect = node.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      setBox({ width: rect.width, height: rect.height });
      setIsMeasured(true);
    }

    const resizeObserver = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      if (width > 0 && height > 0) {
        setBox({ width, height });
        setIsMeasured(true);
      }
    });
    resizeObserver.observe(node);
    return () => resizeObserver.disconnect();
  }, [nodeRef]);

  return { box, isMeasured };
}

function catmullRomPath(points: [number, number][]): string {
  const [[startX, startY]] = points;
  let d = `M${startX.toFixed(2)},${startY.toFixed(2)}`;

  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] ?? points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] ?? p2;

    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    const c2y = p2[1] - (p3[1] - p1[1]) / 6;

    d += ` C${c1x.toFixed(2)},${c1y.toFixed(2)} ${c2x.toFixed(2)},${c2y.toFixed(2)} ${p2[0].toFixed(2)},${p2[1].toFixed(2)}`;
  }

  return d;
}

function buildGeometry(
  data: number[],
  width: number,
  height: number,
  padding: number,
): SparklineGeometry {
  if (data.length < 2) return { points: [], line: "", area: "" };

  let min = data[0];
  let max = data[0];
  for (let i = 1; i < data.length; i++) {
    const value = data[i];
    if (value < min) min = value;
    if (value > max) max = value;
  }
  const range = max - min || 1;
  const innerWidth = width - padding * 2;
  const innerHeight = height - padding * 2;

  const points = data.map((value, index): [number, number] => {
    const x = padding + (index / (data.length - 1)) * innerWidth;
    const y = padding + innerHeight - ((value - min) / range) * innerHeight;
    return [x, y];
  });

  const line = catmullRomPath(points);
  const [firstX] = points[0];
  const [lastX] = points[points.length - 1];
  const area = `${line} L${lastX.toFixed(2)},${height} L${firstX.toFixed(2)},${height} Z`;

  return { points, line, area };
}

function nearestPointIndex(points: [number, number][], pointerX: number) {
  let closest = 0;
  let closestDistance = Infinity;
  for (let i = 0; i < points.length; i++) {
    const distance = Math.abs(points[i][0] - pointerX);
    if (distance < closestDistance) {
      closestDistance = distance;
      closest = i;
    }
  }
  return closest;
}

function useMeasuredSize(
  nodeRef: React.RefObject<HTMLDivElement | null>,
  key: number | null,
) {
  const [size, setSize] = useState(DEFAULT_TOOLTIP_SIZE);

  useLayoutEffect(() => {
    const node = nodeRef.current;
    if (!node) return;
    const rect = node.getBoundingClientRect();
    setSize({ width: rect.width, height: rect.height });
  }, [key, nodeRef]);

  return size;
}

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), Math.max(min, max));
}

function useReveal(active: boolean) {
  const [revealed, setRevealed] = useState(false);
  const hasTriggeredRef = useRef(false);

  useEffect(() => {
    if (!active || hasTriggeredRef.current) return;
    hasTriggeredRef.current = true;
    const frame = requestAnimationFrame(() => setRevealed(true));
    return () => cancelAnimationFrame(frame);
  }, [active]);

  return revealed;
}

export const Sparkline = memo(
  forwardRef<HTMLDivElement, SparklineProps>(function Sparkline(
    {
      data,
      accent,
      strokeWidth = "md",
      showArea = false,
      showEndDot = false,
      interactive = false,
      animate = false,
      className,
      style,
      onPointerMove,
      onPointerLeave,
      "aria-label": ariaLabel,
      ...props
    },
    ref,
  ) {
    const gradientId = useId();
    const clipId = useId();
    const nodeRef = useRef<HTMLDivElement | null>(null);
    const tooltipRef = useRef<HTMLDivElement | null>(null);
    const { box, isMeasured } = useMeasuredBox(nodeRef);
    const [activeIndex, setActiveIndex] = useState<number | null>(null);
    const tooltipSize = useMeasuredSize(tooltipRef, activeIndex);

    const stroke = useMemo(() => getStrokeWidthPx(strokeWidth), [strokeWidth]);
    const padding = stroke * PADDING_STROKE_MULTIPLIER;

    const { points, line, area } = useMemo(
      () => buildGeometry(data, box.width, box.height, padding),
      [data, box.width, box.height, padding],
    );

    const hasLine = points.length >= 2;
    const last = hasLine ? points[points.length - 1] : undefined;
    const active =
      hasLine && activeIndex !== null ? points[activeIndex] : undefined;
    const revealed = useReveal(animate && isMeasured);

    const tooltipLeft = active
      ? clamp(
          active[0] - tooltipSize.width / 2,
          0,
          box.width - tooltipSize.width,
        )
      : 0;

    return (
      <div
        ref={(node) => {
          nodeRef.current = node;
          setRef(ref, node);
        }}
        role={ariaLabel ? "img" : undefined}
        aria-label={ariaLabel}
        aria-hidden={ariaLabel ? undefined : true}
        className={cx(DEFAULT_SIZE_CLASSES, "relative", className)}
        style={{ ...style, color: accent }}
        onPointerMove={(event: PointerEvent<HTMLDivElement>) => {
          onPointerMove?.(event);
          if (!interactive || !hasLine) return;
          const rect = event.currentTarget.getBoundingClientRect();
          setActiveIndex(nearestPointIndex(points, event.clientX - rect.left));
        }}
        onPointerLeave={(event: PointerEvent<HTMLDivElement>) => {
          onPointerLeave?.(event);
          setActiveIndex(null);
        }}
        {...props}
      >
        <svg
          viewBox={`0 0 ${box.width} ${box.height}`}
          fill="none"
          className="block h-full w-full overflow-visible"
        >
          {hasLine && animate && (
            <defs>
              <clipPath id={clipId}>
                <rect
                  x={0}
                  y={0}
                  height={box.height}
                  style={{ width: revealed ? box.width : 0 }}
                  className="transition-[width] duration-slow ease-standard"
                />
              </clipPath>
            </defs>
          )}
          {hasLine && showArea && (
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="currentColor" stopOpacity="0.14" />
                <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
              </linearGradient>
            </defs>
          )}
          <g clipPath={hasLine && animate ? `url(#${clipId})` : undefined}>
            {hasLine && showArea && (
              <path d={area} fill={`url(#${gradientId})`} stroke="none" />
            )}
            {hasLine && (
              <path
                d={line}
                stroke="currentColor"
                style={{ strokeWidth: STROKE_WIDTH_VAR[strokeWidth] }}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}
            {hasLine && showEndDot && !active && last && (
              <circle
                cx={last[0]}
                cy={last[1]}
                r={stroke * DOT_RADIUS_STROKE_MULTIPLIER}
                fill="currentColor"
              />
            )}
          </g>
          {active && (
            <>
              <line
                x1={active[0]}
                x2={active[0]}
                y1={0}
                y2={box.height}
                stroke="currentColor"
                strokeWidth={1}
                strokeDasharray="3 3"
                className="text-foreground-low"
              />
              <circle
                cx={active[0]}
                cy={active[1]}
                r={stroke * DOT_RADIUS_STROKE_MULTIPLIER}
                fill="currentColor"
              />
            </>
          )}
        </svg>
        {active && activeIndex !== null && (
          <div
            ref={tooltipRef}
            className="pointer-events-none absolute rounded-chip border border-border bg-raised px-2 py-1 text-xs whitespace-nowrap text-foreground-high"
            style={{
              left: tooltipLeft,
              top: active[1],
              transform: TOOLTIP_TRANSFORM,
            }}
          >
            {data[activeIndex].toLocaleString()}
          </div>
        )}
      </div>
    );
  }),
);

Sparkline.displayName = "Sparkline";
