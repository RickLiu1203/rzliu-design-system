import {
  forwardRef,
  memo,
  useCallback,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { ForwardedRef, HTMLAttributes, PointerEvent } from "react";
import { cx } from "../../lib/cx";
import { readCssNumber } from "../../lib/readCssNumber";
import { seriesColor } from "../Chart/seriesColor";
import type { CategoricalDatum, ChartConfig } from "../Chart/chartTypes";

export type BarChartTextSize = "2xs" | "xs" | "sm";

export interface BarChartProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  /** One row per x-axis category. Each series in `config` reads its value
   * from the matching key on every row. */
  data: CategoricalDatum[];
  /** Defines which keys render as series, their legend/tooltip labels, and
   * their position between `accent` and `accentTo` -- the 1st entry sits at
   * `accent`, the last at `accentTo`, with every entry between spaced
   * evenly. */
  config: ChartConfig;
  /** Stacks every row's series into one bar per category instead of
   * grouping them side by side. The same shape works whether `data` has one
   * row (a single stacked bar showing one source's composition) or many
   * rows (compare totals or composition across sources). */
  stacked?: boolean;
  /** Lays categories out top-to-bottom with bars growing rightward from a
   * left-hand baseline, instead of the default left-to-right categories
   * with bars growing upward. Useful for long or many category labels. */
  horizontal?: boolean;
  /** Any CSS color -- a design token `var()` (including status tokens like
   * `var(--color-success)`/`var(--color-error)`, same as any other color) or
   * a raw value. Pass `var(--color-foreground-high)` for a plain
   * high-contrast look. When `accentTo` is omitted, every series still gets
   * a distinct shade of this one color rather than sharing one identical
   * flat fill -- see `accentTo`. */
  accent: string;
  /** A second color -- when set, each series' color is interpolated evenly
   * across a gradient from `accent` to this color. When omitted, the
   * gradient instead runs from `accent` to a faded, opaque tint of itself,
   * so series stay visually distinct without a second color to manage. */
  accentTo?: string;
  /** Shows a legend mapping each series to its color; clicking an entry
   * isolates/restores that series and rescales the chart to the remaining
   * ones. Defaults to showing whenever there's more than one series -- a
   * single series needs no legend, its identity comes from context (e.g. a
   * surrounding heading), never a chart title. */
  showLegend?: boolean;
  /** Shows a per-category tooltip and dims the other categories on hover.
   * Mouse-only -- there's no keyboard equivalent yet, matching Sparkline. */
  interactive?: boolean;
  /** Grows bars up from the baseline on mount, via a clip sweep. Plays once
   * per mount -- toggling this later doesn't replay it. */
  animate?: boolean;
  /** Size of the tick-value/category label text and the legend text, from
   * the Typography scale. Gridlines, the baseline, and the tooltip are
   * unaffected. */
  textSize?: BarChartTextSize;
  /** Shows the tick-value and category label text on both axes. Gridlines
   * and the baseline still render when this is off -- it hides only the
   * text, and reclaims the space that text reserved so the plot area fills
   * the freed room. */
  showAxisLabels?: boolean;
  /** Accessible name for the chart, e.g. "Revenue by channel, Q1-Q4". Paired
   * with a visually-hidden data table screen readers get in place of the
   * (decorative) SVG. */
  "aria-label"?: string;
}

interface ChartMetrics {
  spacing: number;
  barRadius: number;
  gap: number;
}

let metricsCache: ChartMetrics | null = null;

function getChartMetrics(): ChartMetrics {
  if (!metricsCache) {
    metricsCache = {
      spacing: readCssNumber("--spacing", 4),
      barRadius: readCssNumber("--chart-bar-radius", 4),
      gap: readCssNumber("--chart-gap", 2),
    };
  }
  return metricsCache;
}

const DEFAULT_SIZE_CLASSES = "h-64 w-full";
const DEFAULT_BOX = { width: 480, height: 220 };
const DEFAULT_TOOLTIP_SIZE = { width: 0, height: 0 };
const Y_TICK_COUNT = 4;
const BAND_GAP_RATIO = 0.36;
const GROUP_INNER_GAP_RATIO = 0.18;
const TOOLTIP_OFFSET = 8;
const TOOLTIP_TRANSFORM = `translateY(calc(-100% - ${TOOLTIP_OFFSET}px))`;

const TEXT_SIZE_CLASSES: Record<BarChartTextSize, string> = {
  "2xs": "text-2xs",
  xs: "text-xs",
  sm: "text-sm",
};

const AXIS_RESERVE_RATIO: Record<BarChartTextSize, { text: number; tick: number }> = {
  "2xs": { text: 9, tick: 6 },
  xs: { text: 10, tick: 7 },
  sm: { text: 11, tick: 8 },
};

const FOCUS_RING =
  "outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

interface PlotMetrics {
  left: number;
  top: number;
  width: number;
  height: number;
  baselineY: number;
}

interface TickMark {
  value: number;
  pos: number;
}

interface BarSegment {
  rowIndex: number;
  seriesKey: string;
  path: string;
  colorVar: string;
}

interface Band {
  rowIndex: number;
  pos: number;
  size: number;
  center: number;
  label: string;
  tip: number;
}

interface ChartGeometry {
  plot: PlotMetrics;
  ticks: TickMark[];
  segments: BarSegment[];
  bands: Band[];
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

function useReveal(active: boolean) {
  const [revealed, setRevealed] = useState(false);
  const hasTriggeredRef = useRef(false);

  useLayoutEffect(() => {
    if (!active || hasTriggeredRef.current) return;
    hasTriggeredRef.current = true;
    const frame = requestAnimationFrame(() => setRevealed(true));
    return () => cancelAnimationFrame(frame);
  }, [active]);

  return revealed;
}

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), Math.max(min, max));
}

function numberOrZero(value: string | number | undefined): number {
  const n = typeof value === "number" ? value : Number(value);
  return Number.isFinite(n) && n > 0 ? n : 0;
}

function computeNiceScale(maxValue: number, tickCount: number) {
  if (maxValue <= 0) return { niceMax: 0, step: 1 };
  const roughStep = maxValue / tickCount;
  const magnitude = 10 ** Math.floor(Math.log10(roughStep));
  const residual = roughStep / magnitude;
  const niceResidual =
    residual > 5 ? 10 : residual > 2 ? 5 : residual > 1 ? 2 : 1;
  const step = niceResidual * magnitude;
  const niceMax = Math.ceil(maxValue / step) * step;
  return { niceMax, step };
}

function roundedRectPath(
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
  edge: "top" | "right",
): string {
  if (width <= 0 || height <= 0) return "";
  const r =
    edge === "top"
      ? Math.max(0, Math.min(radius, width / 2, height))
      : Math.max(0, Math.min(radius, height / 2, width));
  if (r < 0.5) {
    return `M${x.toFixed(2)},${(y + height).toFixed(2)} V${y.toFixed(2)} H${(x + width).toFixed(2)} V${(y + height).toFixed(2)} Z`;
  }
  if (edge === "top") {
    return [
      `M${x.toFixed(2)},${(y + height).toFixed(2)}`,
      `V${(y + r).toFixed(2)}`,
      `A${r.toFixed(2)},${r.toFixed(2)} 0 0 1 ${(x + r).toFixed(2)},${y.toFixed(2)}`,
      `H${(x + width - r).toFixed(2)}`,
      `A${r.toFixed(2)},${r.toFixed(2)} 0 0 1 ${(x + width).toFixed(2)},${(y + r).toFixed(2)}`,
      `V${(y + height).toFixed(2)}`,
      "Z",
    ].join(" ");
  }
  return [
    `M${x.toFixed(2)},${y.toFixed(2)}`,
    `H${(x + width - r).toFixed(2)}`,
    `A${r.toFixed(2)},${r.toFixed(2)} 0 0 1 ${(x + width).toFixed(2)},${(y + r).toFixed(2)}`,
    `V${(y + height - r).toFixed(2)}`,
    `A${r.toFixed(2)},${r.toFixed(2)} 0 0 1 ${(x + width - r).toFixed(2)},${(y + height).toFixed(2)}`,
    `H${x.toFixed(2)}`,
    "Z",
  ].join(" ");
}

function buildGeometry(
  data: CategoricalDatum[],
  config: ChartConfig,
  visibleConfig: ChartConfig,
  stacked: boolean,
  horizontal: boolean,
  accent: string,
  accentTo: string | undefined,
  width: number,
  height: number,
  metrics: ChartMetrics,
  textSize: BarChartTextSize,
  showAxisLabels: boolean,
): ChartGeometry {
  const reserve = AXIS_RESERVE_RATIO[textSize];
  const textAxisSize = showAxisLabels ? metrics.spacing * reserve.text : 0;
  const tickAxisSize = showAxisLabels ? metrics.spacing * reserve.tick : 0;
  const topPadding = metrics.spacing * 3;

  const plot: PlotMetrics = {
    left: textAxisSize,
    top: topPadding,
    width: Math.max(0, width - textAxisSize),
    height: Math.max(0, height - topPadding - tickAxisSize),
    baselineY: height - tickAxisSize,
  };

  if (data.length === 0 || plot.width <= 0 || plot.height <= 0) {
    return { plot, ticks: [], segments: [], bands: [] };
  }

  const scaleConfig = visibleConfig.length > 0 ? visibleConfig : config;
  let maxValue = 0;
  for (const row of data) {
    if (stacked) {
      let sum = 0;
      for (const series of scaleConfig) sum += numberOrZero(row[series.key]);
      if (sum > maxValue) maxValue = sum;
    } else {
      for (const series of scaleConfig) {
        const value = numberOrZero(row[series.key]);
        if (value > maxValue) maxValue = value;
      }
    }
  }

  const { niceMax, step } = computeNiceScale(maxValue, Y_TICK_COUNT);
  const tickCount = niceMax > 0 ? Math.round(niceMax / step) : 0;
  const valueScale = horizontal
    ? (value: number) =>
        niceMax > 0 ? plot.left + (value / niceMax) * plot.width : plot.left
    : (value: number) =>
        niceMax > 0 ? plot.baselineY - (value / niceMax) * plot.height : plot.baselineY;

  const ticks: TickMark[] = Array.from({ length: tickCount + 1 }, (_, i) => {
    const value = i * step;
    return { value, pos: valueScale(value) };
  });

  const categoryAxisLength = horizontal ? plot.height : plot.width;
  const bandSize = categoryAxisLength / data.length;
  const bandGap = bandSize * BAND_GAP_RATIO;
  const bandInner = Math.max(0, bandSize - bandGap);
  const categoryAxisStart = horizontal ? plot.top : plot.left;
  const edge: "top" | "right" = horizontal ? "right" : "top";

  const segments: BarSegment[] = [];
  const bands: Band[] = [];

  data.forEach((row, rowIndex) => {
    const bandStart = categoryAxisStart + rowIndex * bandSize + bandGap / 2;
    let tip = horizontal ? plot.left : plot.baselineY;

    if (stacked) {
      let cumulative = 0;
      visibleConfig.forEach((series, seriesIndex) => {
        const value = numberOrZero(row[series.key]);
        const v0 = valueScale(cumulative);
        const v1 = valueScale(cumulative + value);
        const isNear = seriesIndex === 0;
        const isFar = seriesIndex === visibleConfig.length - 1;
        const insetNear = isNear ? 0 : metrics.gap / 2;
        const insetFar = isFar ? 0 : metrics.gap / 2;
        const radius = isFar ? metrics.barRadius : 0;

        let path: string;
        if (horizontal) {
          const segX = v0 + insetNear;
          const segWidth = Math.max(0, v1 - insetFar - segX);
          path = roundedRectPath(segX, bandStart, segWidth, bandInner, radius, edge);
          if (segX + segWidth > tip) tip = segX + segWidth;
        } else {
          const segY = v1 + insetFar;
          const segHeight = Math.max(0, v0 - insetNear - segY);
          path = roundedRectPath(bandStart, segY, bandInner, segHeight, radius, edge);
          if (segY < tip) tip = segY;
        }

        segments.push({
          rowIndex,
          seriesKey: series.key,
          path,
          colorVar: seriesColor(config.indexOf(series), config.length, accent, accentTo),
        });
        cumulative += value;
      });
    } else {
      const seriesCount = visibleConfig.length;
      const groupGap = seriesCount > 1 ? bandInner * GROUP_INNER_GAP_RATIO : 0;
      const totalGap = groupGap * Math.max(0, seriesCount - 1);
      const barThickness = seriesCount > 0 ? Math.max(0, (bandInner - totalGap) / seriesCount) : 0;

      visibleConfig.forEach((series, seriesIndex) => {
        const value = numberOrZero(row[series.key]);
        const barStart = bandStart + seriesIndex * (barThickness + groupGap);

        let path: string;
        if (horizontal) {
          const barEnd = valueScale(value);
          const barLength = Math.max(0, barEnd - plot.left);
          path = roundedRectPath(plot.left, barStart, barLength, barThickness, metrics.barRadius, edge);
          if (barEnd > tip) tip = barEnd;
        } else {
          const barY = valueScale(value);
          const barHeight = Math.max(0, plot.baselineY - barY);
          path = roundedRectPath(barStart, barY, barThickness, barHeight, metrics.barRadius, edge);
          if (barY < tip) tip = barY;
        }

        segments.push({
          rowIndex,
          seriesKey: series.key,
          path,
          colorVar: seriesColor(config.indexOf(series), config.length, accent, accentTo),
        });
      });
    }

    bands.push({
      rowIndex,
      pos: categoryAxisStart + rowIndex * bandSize,
      size: bandSize,
      center: categoryAxisStart + rowIndex * bandSize + bandSize / 2,
      label: String(row.x),
      tip,
    });
  });

  return { plot, ticks, segments, bands };
}

function nearestBandIndex(bands: Band[], pointerPos: number): number | null {
  for (const band of bands) {
    if (pointerPos >= band.pos && pointerPos <= band.pos + band.size) return band.rowIndex;
  }
  return null;
}

export const BarChart = memo(
  forwardRef<HTMLDivElement, BarChartProps>(function BarChart(
    {
      data,
      config,
      stacked = false,
      horizontal = false,
      accent,
      accentTo,
      showLegend,
      interactive = true,
      animate = false,
      textSize = "2xs",
      showAxisLabels = true,
      className,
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
    const { box, isMeasured } = useMeasuredBox(plotRef);
    const [hiddenKeys, setHiddenKeys] = useState<Set<string>>(() => new Set());
    const [activeRowIndex, setActiveRowIndex] = useState<number | null>(null);
    const tooltipSize = useMeasuredSize(tooltipRef, activeRowIndex);
    const revealed = useReveal(animate && isMeasured);

    const metrics = getChartMetrics();

    const visibleConfig = useMemo(
      () => config.filter((series) => !hiddenKeys.has(series.key)),
      [config, hiddenKeys],
    );

    const geometry = useMemo(
      () =>
        buildGeometry(
          data,
          config,
          visibleConfig,
          stacked,
          horizontal,
          accent,
          accentTo,
          box.width,
          box.height,
          metrics,
          textSize,
          showAxisLabels,
        ),
      [
        data,
        config,
        visibleConfig,
        stacked,
        horizontal,
        accent,
        accentTo,
        box.width,
        box.height,
        metrics,
        textSize,
        showAxisLabels,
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

    const resolvedShowLegend = showLegend ?? config.length > 1;
    const activeBand =
      activeRowIndex !== null ? geometry.bands[activeRowIndex] : undefined;
    const activeRow =
      activeRowIndex !== null ? data[activeRowIndex] : undefined;
    const tooltipPosition = activeBand
      ? horizontal
        ? {
            left: activeBand.tip + TOOLTIP_OFFSET,
            top: clamp(activeBand.center - tooltipSize.height / 2, 0, box.height - tooltipSize.height),
            transform: undefined,
          }
        : {
            left: clamp(activeBand.center - tooltipSize.width / 2, 0, box.width - tooltipSize.width),
            top: activeBand.tip,
            transform: TOOLTIP_TRANSFORM,
          }
      : { left: 0, top: 0, transform: undefined };

    return (
      <div
        ref={(node) => setRef(ref, node)}
        className={cx(DEFAULT_SIZE_CLASSES, "flex flex-col gap-2.5 text-foreground-high", className)}
        {...props}
      >
        <div
          ref={plotRef}
          className="relative min-h-0 flex-1"
          onPointerMove={(event: PointerEvent<HTMLDivElement>) => {
            onPointerMove?.(event);
            if (!interactive) return;
            const rect = event.currentTarget.getBoundingClientRect();
            const pointerPos = horizontal
              ? event.clientY - rect.top
              : event.clientX - rect.left;
            setActiveRowIndex(nearestBandIndex(geometry.bands, pointerPos));
          }}
          onPointerLeave={(event: PointerEvent<HTMLDivElement>) => {
            onPointerLeave?.(event);
            setActiveRowIndex(null);
          }}
        >
          <svg
            viewBox={`0 0 ${box.width} ${box.height}`}
            className="block h-full w-full overflow-visible"
            aria-hidden="true"
          >
            {geometry.ticks.map((tick) =>
              horizontal ? (
                <g key={tick.value}>
                  {tick.value > 0 && (
                    <line
                      x1={tick.pos}
                      x2={tick.pos}
                      y1={geometry.plot.top}
                      y2={geometry.plot.baselineY}
                      stroke="currentColor"
                      strokeWidth={1}
                      className="text-border"
                    />
                  )}
                  {showAxisLabels && (
                    <text
                      x={tick.pos}
                      y={geometry.plot.baselineY + metrics.spacing * 2}
                      textAnchor="middle"
                      dominantBaseline="hanging"
                      fill="currentColor"
                      className={cx(TEXT_SIZE_CLASSES[textSize], "text-foreground-medium")}
                    >
                      {tick.value.toLocaleString()}
                    </text>
                  )}
                </g>
              ) : (
                <g key={tick.value}>
                  {tick.value > 0 && (
                    <line
                      x1={geometry.plot.left}
                      x2={box.width}
                      y1={tick.pos}
                      y2={tick.pos}
                      stroke="currentColor"
                      strokeWidth={1}
                      className="text-border"
                    />
                  )}
                  {showAxisLabels && (
                    <text
                      x={geometry.plot.left - metrics.spacing * 2}
                      y={tick.pos}
                      textAnchor="end"
                      dominantBaseline="middle"
                      fill="currentColor"
                      className={cx(TEXT_SIZE_CLASSES[textSize], "text-foreground-medium")}
                    >
                      {tick.value.toLocaleString()}
                    </text>
                  )}
                </g>
              ),
            )}
            {animate &&
              (horizontal ? (
                <defs>
                  <clipPath id={clipId}>
                    <rect
                      y={0}
                      height={box.height}
                      style={{
                        x: revealed ? 0 : geometry.plot.left,
                        width: revealed ? box.width : 0,
                      }}
                      className="transition-[x,width] duration-slow ease-standard"
                    />
                  </clipPath>
                </defs>
              ) : (
                <defs>
                  <clipPath id={clipId}>
                    <rect
                      x={0}
                      width={box.width}
                      style={{
                        y: revealed ? 0 : geometry.plot.baselineY,
                        height: revealed ? box.height : 0,
                      }}
                      className="transition-[y,height] duration-slow ease-standard"
                    />
                  </clipPath>
                </defs>
              ))}
            <g clipPath={animate ? `url(#${clipId})` : undefined}>
              {geometry.segments.map((segment) => (
                <path
                  key={`${segment.rowIndex}-${segment.seriesKey}`}
                  d={segment.path}
                  fill={segment.colorVar}
                  opacity={
                    !interactive || activeRowIndex === null || activeRowIndex === segment.rowIndex
                      ? 1
                      : 0.35
                  }
                  className="transition-opacity duration-rapid ease-standard"
                />
              ))}
            </g>
            {horizontal ? (
              <line
                x1={geometry.plot.left}
                x2={geometry.plot.left}
                y1={geometry.plot.top}
                y2={geometry.plot.baselineY}
                stroke="currentColor"
                strokeWidth={1}
                className="text-border"
              />
            ) : (
              <line
                x1={geometry.plot.left}
                x2={box.width}
                y1={geometry.plot.baselineY}
                y2={geometry.plot.baselineY}
                stroke="currentColor"
                strokeWidth={1}
                className="text-border"
              />
            )}
            {showAxisLabels &&
              geometry.bands.map((band) =>
                horizontal ? (
                  <text
                    key={band.rowIndex}
                    x={geometry.plot.left - metrics.spacing * 2}
                    y={band.center}
                    textAnchor="end"
                    dominantBaseline="middle"
                    fill="currentColor"
                    className={cx(TEXT_SIZE_CLASSES[textSize], "text-foreground-medium")}
                  >
                    {band.label}
                  </text>
                ) : (
                  <text
                    key={band.rowIndex}
                    x={band.center}
                    y={box.height - metrics.spacing}
                    textAnchor="middle"
                    fill="currentColor"
                    className={cx(TEXT_SIZE_CLASSES[textSize], "text-foreground-medium")}
                  >
                    {band.label}
                  </text>
                ),
              )}
          </svg>
          {interactive && activeBand && activeRow && (
            <div
              ref={tooltipRef}
              className="pointer-events-none absolute z-10 rounded-chip border border-border bg-raised px-2.5 py-1.5 text-xs whitespace-nowrap text-foreground-high"
              style={{
                left: tooltipPosition.left,
                top: tooltipPosition.top,
                transform: tooltipPosition.transform,
              }}
            >
              <div className="mb-1 font-medium">{activeBand.label}</div>
              <div className="flex flex-col gap-0.5">
                {visibleConfig.map((series) => (
                  <div key={series.key} className="flex items-center gap-1.5">
                    <span
                      aria-hidden="true"
                      className="size-2 shrink-0 rounded-full"
                      style={{ backgroundColor: seriesColor(config.indexOf(series), config.length, accent, accentTo) }}
                    />
                    <span className="text-foreground-medium">{series.label}</span>
                    <span className="ml-auto font-medium tabular-nums">
                      {numberOrZero(activeRow[series.key]).toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
        {resolvedShowLegend && (
          <div
            className="flex shrink-0 flex-wrap items-center gap-x-4 gap-y-1.5"
            style={{ paddingLeft: geometry.plot.left }}
          >
            {config.map((series, index) => {
              const isHidden = hiddenKeys.has(series.key);
              const Icon = series.icon;
              return (
                <button
                  key={series.key}
                  type="button"
                  onClick={() => toggleSeries(series.key)}
                  aria-pressed={!isHidden}
                  className={cx(
                    FOCUS_RING,
                    TEXT_SIZE_CLASSES[textSize],
                    "flex items-center gap-1.5 rounded-chip text-foreground-medium transition-opacity duration-rapid ease-standard hover:text-foreground-high",
                    isHidden && "opacity-disabled",
                  )}
                >
                  <span
                    aria-hidden="true"
                    className="size-2 shrink-0 rounded-full"
                    style={{ backgroundColor: seriesColor(index, config.length, accent, accentTo) }}
                  />
                  {Icon && <Icon className="size-icon-xs shrink-0" aria-hidden="true" />}
                  <span>{series.label}</span>
                </button>
              );
            })}
          </div>
        )}
        <table className="sr-only" aria-label={ariaLabel ?? "Chart data"}>
          <thead>
            <tr>
              <th scope="col">Category</th>
              {config.map((series) => (
                <th scope="col" key={series.key}>
                  {series.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((row) => (
              <tr key={String(row.x)}>
                <th scope="row">{String(row.x)}</th>
                {config.map((series) => (
                  <td key={series.key}>{numberOrZero(row[series.key])}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }),
);

BarChart.displayName = "BarChart";
