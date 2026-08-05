import {
  forwardRef,
  memo,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { ForwardedRef, SVGAttributes } from "react";
import { cx } from "../../lib/cx";

export type SparklineStrokeWidth = "sm" | "md" | "lg";

export interface SparklineProps
  extends Omit<SVGAttributes<SVGSVGElement>, "viewBox" | "children"> {
  /** Series of values plotted left-to-right, oldest first. Fewer than two
   * points renders an empty chart -- there's no line to draw. */
  data: number[];
  /** Line thickness in pixels. The chart's viewBox is kept 1:1 with its
   * rendered box (via a ResizeObserver), so this maps directly to on-screen
   * pixels regardless of `className` width/height. */
  strokeWidth?: SparklineStrokeWidth;
  /** Fills the area under the line with a low-opacity wash of the current
   * text color. */
  showArea?: boolean;
  /** Marks the last data point with a filled dot, so the current value reads
   * at a glance without a visible axis. */
  showEndDot?: boolean;
}

const STROKE_WIDTH: Record<SparklineStrokeWidth, number> = {
  sm: 1.5,
  md: 2.5,
  lg: 4,
};

const DEFAULT_SIZE_CLASSES = "h-8 w-32";
const DEFAULT_BOX = { width: 128, height: 32 };

interface SparklineGeometry {
  points: [number, number][];
  line: string;
  area: string;
}

function setRef<T>(ref: ForwardedRef<T>, value: T | null) {
  if (typeof ref === "function") ref(value);
  else if (ref) ref.current = value;
}

function useMeasuredBox(nodeRef: React.RefObject<SVGSVGElement | null>) {
  const [box, setBox] = useState(DEFAULT_BOX);

  useLayoutEffect(() => {
    const node = nodeRef.current;
    if (!node) return;

    const resizeObserver = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      if (width > 0 && height > 0) setBox({ width, height });
    });
    resizeObserver.observe(node);
    return () => resizeObserver.disconnect();
  }, [nodeRef]);

  return box;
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

  const min = Math.min(...data);
  const max = Math.max(...data);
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

export const Sparkline = memo(
  forwardRef<SVGSVGElement, SparklineProps>(function Sparkline(
    {
      data,
      strokeWidth = "md",
      showArea = false,
      showEndDot = false,
      className,
      ...props
    },
    ref,
  ) {
    const gradientId = useId();
    const nodeRef = useRef<SVGSVGElement | null>(null);
    const box = useMeasuredBox(nodeRef);

    const stroke = STROKE_WIDTH[strokeWidth];
    const padding = stroke * 1.5;

    const { points, line, area } = useMemo(
      () => buildGeometry(data, box.width, box.height, padding),
      [data, box.width, box.height, padding],
    );

    const hasLine = points.length >= 2;
    const last = hasLine ? points[points.length - 1] : undefined;

    return (
      <svg
        ref={(node) => {
          nodeRef.current = node;
          setRef(ref, node);
        }}
        viewBox={`0 0 ${box.width} ${box.height}`}
        fill="none"
        role="img"
        className={cx(
          DEFAULT_SIZE_CLASSES,
          "overflow-visible text-foreground-high",
          className,
        )}
        {...props}
      >
        {hasLine && showArea && (
          <>
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="currentColor" stopOpacity="0.14" />
                <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path d={area} fill={`url(#${gradientId})`} stroke="none" />
          </>
        )}
        {hasLine && (
          <path
            d={line}
            stroke="currentColor"
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}
        {hasLine && showEndDot && last && (
          <circle cx={last[0]} cy={last[1]} r={stroke * 1.5} fill="currentColor" />
        )}
      </svg>
    );
  }),
);

Sparkline.displayName = "Sparkline";
