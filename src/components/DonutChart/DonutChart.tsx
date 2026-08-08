import {
  forwardRef,
  memo,
  useCallback,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import type { HTMLAttributes, PointerEvent } from "react";
import { cx } from "../../lib/cx";
import { ChartLegend } from "../Chart/ChartLegend";
import { seriesColor } from "../Chart/seriesColor";
import { getChartMetrics, getDonutThicknessRatio } from "../Chart/chartMetrics";
import { clamp, numberOrZero } from "../Chart/chartGeometry";
import type { Point } from "../Chart/chartGeometry";
import {
  setRef,
  useMeasuredBox,
  useMeasuredSize,
  useReveal,
} from "../Chart/chartHooks";
import { LEGEND_GAP_RATIO, TOOLTIP_OFFSET } from "../Chart/chartConstants";
import type {
  CategoricalDatum,
  ChartConfig,
  ChartDonutThickness,
  ChartLegendPosition,
  ChartTextSize,
} from "../Chart/chartTypes";

export type DonutChartTextSize = ChartTextSize;
export type DonutChartThickness = ChartDonutThickness;

export interface DonutChartProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  "children"
> {
  /** A single row describing the whole's composition -- only `data[0]` is
   * read, since a donut shows one snapshot rather than a series over
   * categories. Each key in `config` reads its slice value from that row,
   * the same shape a single-row stacked `BarChart` already uses. */
  data: CategoricalDatum[];
  /** Defines which keys render as slices and their legend/tooltip labels.
   * Slice order follows this array, starting at 12 o'clock and proceeding
   * clockwise. */
  config: ChartConfig;
  /** Any CSS color -- a design token `var()` (including status tokens like
   * `var(--color-success)`/`var(--color-error)`, same as any other color) or
   * a raw value. When `accentTo` is omitted, every slice still gets a
   * distinct shade of this one color rather than sharing one identical flat
   * fill -- see `accentTo`. */
  accent: string;
  /** A second color -- when set, each slice's color is interpolated evenly
   * across a gradient from `accent` to this color. When omitted, the
   * gradient instead runs from `accent` to a faded, opaque tint of itself,
   * so slices stay visually distinct without a second color to manage. */
  accentTo?: string;
  /** Ring thickness, as a ratio of the outer radius, from the
   * --chart-donut-thickness-sm/md/lg tokens. */
  thickness?: DonutChartThickness;
  /** Where the click-to-isolate legend renders, or `"none"` to omit it.
   * Clicking an entry isolates/restores that slice and recomputes every
   * remaining slice's share against just the visible ones. Defaults to
   * `"bottom"` whenever there's more than one slice and `"none"` otherwise. */
  legend?: ChartLegendPosition;
  /** Dims the other slices and shows a tooltip with the hovered slice's
   * label, value, and share of the total. Mouse-only -- there's no keyboard
   * equivalent yet. */
  interactive?: boolean;
  /** Sweeps the ring in from nothing on mount, via a radial clip reveal.
   * Plays once per mount -- toggling this later doesn't replay it. */
  animate?: boolean;
  /** Size of the legend text, from the Typography scale. A donut has no
   * axes, so this affects only the legend. */
  textSize?: DonutChartTextSize;
  /** Accessible name for the chart, e.g. "Signups by channel, Q4". Paired
   * with a visually-hidden data table screen readers get in place of the
   * (decorative) SVG. */
  "aria-label"?: string;
}

const DEFAULT_SIZE_CLASSES = "h-64 w-full";
const DEFAULT_BOX = { width: 480, height: 220 };

const DONUT_GAP_MULTIPLIER = 4;
const DONUT_CORNER_MULTIPLIER = 2;

interface DonutSlice {
  seriesKey: string;
  label: string;
  value: number;
  share: number;
  colorVar: string;
  angleStart: number;
  angleSweep: number;
  midAngle: number;
  path: string;
}

interface DonutGeometry {
  centerX: number;
  centerY: number;
  outerRadius: number;
  innerRadius: number;
  roundJoinWidth: number;
  slices: DonutSlice[];
  total: number;
  fullTotal: number;
}

function pointOnCircle(
  centerX: number,
  centerY: number,
  angle: number,
  radius: number,
): Point {
  const localAngle = angle - Math.PI / 2;
  return {
    x: centerX + radius * Math.cos(localAngle),
    y: centerY + radius * Math.sin(localAngle),
  };
}

function angularDeviation(radius: number, halfGap: number): number {
  if (halfGap <= 0) return 0;
  if (radius <= halfGap) return Math.PI / 2;
  return Math.asin(halfGap / radius);
}

function buildSlicePath(
  centerX: number,
  centerY: number,
  innerRadius: number,
  outerRadius: number,
  angleStart: number,
  angleEnd: number,
  halfGap: number,
): string {
  const outerDev = angularDeviation(outerRadius, halfGap);
  let a0 = angleStart + outerDev;
  let a1 = angleEnd - outerDev;
  if (a0 > a1) {
    const mid = (angleStart + angleEnd) / 2;
    a0 = mid;
    a1 = mid;
  }

  const innerDev = angularDeviation(innerRadius, halfGap);
  let b0 = angleStart + innerDev;
  let b1 = angleEnd - innerDev;
  if (b0 > b1) {
    const mid = (angleStart + angleEnd) / 2;
    b0 = mid;
    b1 = mid;
  }

  const outerStart = pointOnCircle(centerX, centerY, a0, outerRadius);
  const outerEnd = pointOnCircle(centerX, centerY, a1, outerRadius);
  const innerStart = pointOnCircle(centerX, centerY, b0, innerRadius);
  const innerEnd = pointOnCircle(centerX, centerY, b1, innerRadius);
  const largeArc = a1 - a0 > Math.PI ? 1 : 0;
  const fmt = (n: number) => n.toFixed(2);

  return [
    `M${fmt(outerStart.x)},${fmt(outerStart.y)}`,
    `A${fmt(outerRadius)},${fmt(outerRadius)} 0 ${largeArc} 1 ${fmt(outerEnd.x)},${fmt(outerEnd.y)}`,
    `L${fmt(innerEnd.x)},${fmt(innerEnd.y)}`,
    `A${fmt(innerRadius)},${fmt(innerRadius)} 0 ${largeArc} 0 ${fmt(innerStart.x)},${fmt(innerStart.y)}`,
    "Z",
  ].join(" ");
}

function buildGeometry(
  row: CategoricalDatum | undefined,
  config: ChartConfig,
  visibleConfig: ChartConfig,
  accent: string,
  accentTo: string | undefined,
  thicknessRatio: number,
  width: number,
  height: number,
  metrics: ReturnType<typeof getChartMetrics>,
): DonutGeometry {
  const centerX = width / 2;
  const centerY = height / 2;
  const outerRadius = Math.max(
    0,
    Math.min(width, height) / 2 - metrics.spacing,
  );
  const fullTotal = config.reduce(
    (sum, series) => sum + numberOrZero(row?.[series.key]),
    0,
  );
  const empty: DonutGeometry = {
    centerX,
    centerY,
    outerRadius,
    innerRadius: 0,
    roundJoinWidth: 0,
    slices: [],
    total: 0,
    fullTotal,
  };

  if (!row || outerRadius <= 0 || visibleConfig.length === 0) return empty;

  const ringThickness = outerRadius * thicknessRatio;
  const innerRadius = Math.max(0, outerRadius - ringThickness);

  let total = 0;
  for (const series of visibleConfig) total += numberOrZero(row[series.key]);

  const roundJoinWidth = metrics.barRadius * DONUT_CORNER_MULTIPLIER;
  const padding = roundJoinWidth / 2;
  const coreOuterRadius = Math.max(0, outerRadius - padding);
  const coreInnerRadius = innerRadius + padding;
  const baseGap =
    visibleConfig.length > 1 ? metrics.gap * DONUT_GAP_MULTIPLIER : 0;
  const halfGap = baseGap / 2 + padding;

  let cumulative = 0;
  const slices: DonutSlice[] = visibleConfig.map((series) => {
    const value = numberOrZero(row[series.key]);
    const share = total > 0 ? value / total : 0;
    const angleSweep = share * Math.PI * 2;
    const angleStart = total > 0 ? (cumulative / total) * Math.PI * 2 : 0;
    const angleEnd = angleStart + angleSweep;
    cumulative += value;

    return {
      seriesKey: series.key,
      label: series.label,
      value,
      share,
      colorVar: seriesColor(
        config.indexOf(series),
        config.length,
        accent,
        accentTo,
      ),
      angleStart,
      angleSweep,
      midAngle: angleStart + angleSweep / 2,
      path: buildSlicePath(
        centerX,
        centerY,
        coreInnerRadius,
        coreOuterRadius,
        angleStart,
        angleEnd,
        halfGap,
      ),
    };
  });

  return {
    centerX,
    centerY,
    outerRadius,
    innerRadius,
    roundJoinWidth,
    slices,
    total,
    fullTotal,
  };
}

function sliceIndexAtPoint(
  slices: DonutSlice[],
  innerRadius: number,
  outerRadius: number,
  centerX: number,
  centerY: number,
  pointerX: number,
  pointerY: number,
): number | null {
  if (slices.length === 0) return null;
  const dx = pointerX - centerX;
  const dy = pointerY - centerY;
  const radius = Math.sqrt(dx * dx + dy * dy);
  if (radius < innerRadius || radius > outerRadius) return null;

  let angle = Math.atan2(dy, dx) + Math.PI / 2;
  if (angle < 0) angle += Math.PI * 2;

  for (let i = 0; i < slices.length; i++) {
    const slice = slices[i];
    if (
      angle >= slice.angleStart &&
      angle < slice.angleStart + slice.angleSweep
    ) {
      return i;
    }
  }
  return slices.length - 1;
}

export const DonutChart = memo(
  forwardRef<HTMLDivElement, DonutChartProps>(function DonutChart(
    {
      data,
      config,
      accent,
      accentTo,
      thickness = "md",
      legend,
      interactive = true,
      animate = false,
      textSize = "2xs",
      className,
      style,
      onPointerMove,
      onPointerLeave,
      "aria-label": ariaLabel,
      ...props
    },
    ref,
  ) {
    const clipId = useId();
    const plotRef = useRef<HTMLDivElement | null>(null);
    const tooltipRef = useRef<HTMLDivElement | null>(null);
    const { box, isMeasured } = useMeasuredBox(plotRef, DEFAULT_BOX);
    const [hiddenKeys, setHiddenKeys] = useState<Set<string>>(() => new Set());
    const [activeIndex, setActiveIndex] = useState<number | null>(null);
    const tooltipSize = useMeasuredSize(tooltipRef, activeIndex);
    const revealed = useReveal(animate && isMeasured);

    const metrics = getChartMetrics();
    const thicknessRatio = useMemo(
      () => getDonutThicknessRatio(thickness),
      [thickness],
    );

    const visibleConfig = useMemo(
      () => config.filter((series) => !hiddenKeys.has(series.key)),
      [config, hiddenKeys],
    );

    const geometry = useMemo(
      () =>
        buildGeometry(
          data[0],
          config,
          visibleConfig,
          accent,
          accentTo,
          thicknessRatio,
          box.width,
          box.height,
          metrics,
        ),
      [
        data,
        config,
        visibleConfig,
        accent,
        accentTo,
        thicknessRatio,
        box.width,
        box.height,
        metrics,
      ],
    );

    const toggleSeries = useCallback((key: string) => {
      setHiddenKeys((prev) => {
        const next = new Set(prev);
        if (next.has(key)) next.delete(key);
        else next.add(key);
        return next;
      });
    }, []);

    const resolvedLegend: ChartLegendPosition =
      legend ?? (config.length > 1 ? "bottom" : "none");
    const isVerticalLegend =
      resolvedLegend === "left" || resolvedLegend === "right";
    const legendGap = metrics.spacing * LEGEND_GAP_RATIO[textSize];

    const activeSlice =
      activeIndex !== null ? geometry.slices[activeIndex] : undefined;
    const anchorRadius = geometry.outerRadius + TOOLTIP_OFFSET;
    const anchorAngle = (activeSlice?.midAngle ?? 0) - Math.PI / 2;
    const anchorX = geometry.centerX + anchorRadius * Math.cos(anchorAngle);
    const anchorY = geometry.centerY + anchorRadius * Math.sin(anchorAngle);
    const tooltipLeft = activeSlice
      ? clamp(anchorX - tooltipSize.width / 2, 0, box.width - tooltipSize.width)
      : 0;
    const tooltipTop = activeSlice
      ? clamp(
          anchorY - tooltipSize.height / 2,
          0,
          box.height - tooltipSize.height,
        )
      : 0;

    const legendNode = resolvedLegend !== "none" && (
      <ChartLegend
        config={config}
        hiddenKeys={hiddenKeys}
        onToggle={toggleSeries}
        accent={accent}
        accentTo={accentTo}
        textSize={textSize}
        vertical={isVerticalLegend}
      />
    );

    return (
      <div
        ref={(node) => setRef(ref, node)}
        className={cx(
          DEFAULT_SIZE_CLASSES,
          "flex text-foreground-high",
          isVerticalLegend ? "flex-row" : "flex-col",
          className,
        )}
        style={{ ...style, gap: legendGap }}
        {...props}
      >
        {resolvedLegend === "top" && legendNode}
        {resolvedLegend === "left" && legendNode}
        <div
          ref={plotRef}
          className="relative min-h-0 min-w-0 flex-1"
          onPointerMove={(event: PointerEvent<HTMLDivElement>) => {
            onPointerMove?.(event);
            if (!interactive) return;
            const rect = event.currentTarget.getBoundingClientRect();
            setActiveIndex(
              sliceIndexAtPoint(
                geometry.slices,
                geometry.innerRadius,
                geometry.outerRadius,
                geometry.centerX,
                geometry.centerY,
                event.clientX - rect.left,
                event.clientY - rect.top,
              ),
            );
          }}
          onPointerLeave={(event: PointerEvent<HTMLDivElement>) => {
            onPointerLeave?.(event);
            setActiveIndex(null);
          }}
        >
          <svg
            viewBox={`0 0 ${box.width} ${box.height}`}
            className="block h-full w-full overflow-visible"
            aria-hidden="true"
          >
            {animate && (
              <defs>
                <clipPath id={clipId}>
                  <circle
                    cx={geometry.centerX}
                    cy={geometry.centerY}
                    style={{ r: revealed ? geometry.outerRadius : 0 }}
                    className="transition-[r] duration-slow ease-standard"
                  />
                </clipPath>
              </defs>
            )}
            <g clipPath={animate ? `url(#${clipId})` : undefined}>
              {geometry.slices.map((slice, index) => (
                <path
                  key={slice.seriesKey}
                  d={slice.path}
                  fill={slice.colorVar}
                  stroke={slice.colorVar}
                  strokeWidth={geometry.roundJoinWidth}
                  strokeLinejoin="round"
                  opacity={
                    !interactive ||
                    activeIndex === null ||
                    activeIndex === index
                      ? 1
                      : 0.35
                  }
                  className="transition-opacity duration-rapid ease-standard"
                />
              ))}
            </g>
          </svg>
          {interactive && activeSlice && (
            <div
              ref={tooltipRef}
              className="pointer-events-none absolute z-10 rounded-chip border border-border bg-raised px-2.5 py-1.5 text-xs whitespace-nowrap text-foreground-high"
              style={{ left: tooltipLeft, top: tooltipTop }}
            >
              <div className="flex items-center gap-1.5">
                <span
                  aria-hidden="true"
                  className="size-2 shrink-0 rounded-full"
                  style={{ backgroundColor: activeSlice.colorVar }}
                />
                <span className="font-medium">{activeSlice.label}</span>
                <span className="ml-auto font-medium tabular-nums">
                  {activeSlice.value.toLocaleString()}
                </span>
              </div>
              <div className="mt-0.5 text-foreground-medium tabular-nums">
                {(activeSlice.share * 100).toFixed(1)}%
              </div>
            </div>
          )}
        </div>
        {resolvedLegend === "right" && legendNode}
        {resolvedLegend === "bottom" && legendNode}
        <table className="sr-only" aria-label={ariaLabel ?? "Chart data"}>
          <thead>
            <tr>
              <th scope="col">Label</th>
              <th scope="col">Value</th>
              <th scope="col">Share</th>
            </tr>
          </thead>
          <tbody>
            {config.map((series) => {
              const value = numberOrZero(data[0]?.[series.key]);
              const share =
                geometry.fullTotal > 0 ? value / geometry.fullTotal : 0;
              return (
                <tr key={series.key}>
                  <th scope="row">{series.label}</th>
                  <td>{value}</td>
                  <td>{(share * 100).toFixed(1)}%</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    );
  }),
);

DonutChart.displayName = "DonutChart";
