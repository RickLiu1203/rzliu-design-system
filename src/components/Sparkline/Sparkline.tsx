import { forwardRef, memo, useId, useMemo, useRef, useState } from "react";
import type { HTMLAttributes, PointerEvent } from "react";
import { cx } from "../../lib/cx";
import { getStrokeWidthPx, STROKE_WIDTH_VAR } from "../Chart/chartMetrics";
import { catmullRomPath, clamp } from "../Chart/chartGeometry";
import type { Point } from "../Chart/chartGeometry";
import { setRef, useMeasuredBox, useMeasuredSize, useReveal } from "../Chart/chartHooks";
import { TOOLTIP_TRANSFORM } from "../Chart/chartConstants";
import type { ChartStrokeWidth } from "../Chart/chartTypes";

export type SparklineStrokeWidth = ChartStrokeWidth;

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

const PADDING_STROKE_MULTIPLIER = 1.5;
const DOT_RADIUS_STROKE_MULTIPLIER = 1.5;

const DEFAULT_SIZE_CLASSES = "h-8 w-32";
const DEFAULT_BOX = { width: 128, height: 32 };

interface SparklineGeometry {
  points: Point[];
  line: string;
  area: string;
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

  const points: Point[] = data.map((value, index) => ({
    x: padding + (index / (data.length - 1)) * innerWidth,
    y: padding + innerHeight - ((value - min) / range) * innerHeight,
  }));

  const line = catmullRomPath(points);
  const first = points[0];
  const last = points[points.length - 1];
  const area = `${line} L${last.x.toFixed(2)},${height} L${first.x.toFixed(2)},${height} Z`;

  return { points, line, area };
}

function nearestPointIndex(points: Point[], pointerX: number) {
  let closest = 0;
  let closestDistance = Infinity;
  for (let i = 0; i < points.length; i++) {
    const distance = Math.abs(points[i].x - pointerX);
    if (distance < closestDistance) {
      closestDistance = distance;
      closest = i;
    }
  }
  return closest;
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
    const { box, isMeasured } = useMeasuredBox(nodeRef, DEFAULT_BOX);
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
          active.x - tooltipSize.width / 2,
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
                cx={last.x}
                cy={last.y}
                r={stroke * DOT_RADIUS_STROKE_MULTIPLIER}
                fill="currentColor"
              />
            )}
          </g>
          {active && (
            <>
              <line
                x1={active.x}
                x2={active.x}
                y1={0}
                y2={box.height}
                stroke="currentColor"
                strokeWidth={1}
                strokeDasharray="3 3"
                className="text-foreground-low"
              />
              <circle
                cx={active.x}
                cy={active.y}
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
              top: active.y,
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
