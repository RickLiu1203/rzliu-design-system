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
import { getChartMetrics, getStrokeWidthPx, STROKE_WIDTH_VAR } from "../Chart/chartMetrics";
import {
  catmullRomPath,
  clamp,
  computeNiceScale,
  numberOrZero,
} from "../Chart/chartGeometry";
import type { Point } from "../Chart/chartGeometry";
import { setRef, useMeasuredBox, useMeasuredSize, useReveal } from "../Chart/chartHooks";
import {
  AXIS_RESERVE_RATIO,
  LEGEND_GAP_RATIO,
  TEXT_SIZE_CLASSES,
  TOOLTIP_TRANSFORM,
  Y_AXIS_LABEL_GAP_RATIO,
} from "../Chart/chartConstants";
import type {
  CategoricalDatum,
  ChartConfig,
  ChartLegendPosition,
  ChartStrokeWidth,
  ChartTextSize,
} from "../Chart/chartTypes";

export type LineChartTextSize = ChartTextSize;
export type LineChartStrokeWidth = ChartStrokeWidth;
export type LineChartDots = "none" | "all" | "end";

export interface LineChartProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  "children"
> {
  /** One row per x-axis category. Each series in `config` reads its value
   * from the matching key on every row. */
  data: CategoricalDatum[];
  /** Defines which keys render as series, their legend/tooltip labels, and
   * their position between `accent` and `accentTo` -- the 1st entry sits at
   * `accent`, the last at `accentTo`, with every entry between spaced
   * evenly. */
  config: ChartConfig;
  /** Any CSS color -- a design token `var()` (including status tokens like
   * `var(--color-success)`/`var(--color-error)`, same as any other color) or
   * a raw value. Pass `var(--color-foreground-high)` for a plain
   * high-contrast look. When `accentTo` is omitted, every series still gets
   * a distinct shade of this one color rather than sharing one identical
   * flat line -- see `accentTo`. */
  accent: string;
  /** A second color -- when set, each series' color is interpolated evenly
   * across a gradient from `accent` to this color. When omitted, the
   * gradient instead runs from `accent` to a faded, opaque tint of itself,
   * so series stay visually distinct without a second color to manage. */
  accentTo?: string;
  /** Maps to the --chart-stroke-sm/md/lg tokens from the Charts foundation. */
  strokeWidth?: LineChartStrokeWidth;
  /** Fills the area under each line with a low-opacity wash of that line's
   * color, fading to transparent at the baseline. */
  showArea?: boolean;
  /** Which data points get a persistent filled dot, independent of hover:
   * `"none"` draws no persistent dots, `"all"` marks every point, `"end"`
   * marks only each line's last point (its current value). */
  dots?: LineChartDots;
  /** Where the click-to-isolate legend renders, or `"none"` to omit it.
   * Clicking an entry isolates/restores that series and rescales the chart
   * to the remaining ones. Defaults to `"bottom"` whenever there's more than
   * one series and `"none"` otherwise -- a single series needs no legend,
   * its identity comes from context (e.g. a surrounding heading), never a
   * chart title. */
  legend?: ChartLegendPosition;
  /** Shows a crosshair and a per-category tooltip listing every series'
   * value on hover, snapped to the nearest category. Mouse-only -- there's
   * no keyboard equivalent yet. */
  interactive?: boolean;
  /** Draws each line in from the left on mount, via a clip sweep. Plays once
   * per mount -- toggling this later doesn't replay it. */
  animate?: boolean;
  /** Size of the tick-value/category label text and the legend text, from
   * the Typography scale. Gridlines, the baseline, and the tooltip are
   * unaffected. */
  textSize?: LineChartTextSize;
  /** Shows the tick-value and category label text on both axes. Gridlines
   * and the baseline still render when this is off -- it hides only the
   * text, and reclaims the space that text reserved so the plot area fills
   * the freed room. */
  showAxisLabels?: boolean;
  /** Accessible name for the chart, e.g. "Revenue trend, Q1-Q4". Paired
   * with a visually-hidden data table screen readers get in place of the
   * (decorative) SVG. */
  "aria-label"?: string;
}

const DOT_RADIUS_STROKE_MULTIPLIER = 1.5;
const ACTIVE_DOT_RADIUS_STROKE_MULTIPLIER = 2;

const DEFAULT_SIZE_CLASSES = "h-64 w-full";
const DEFAULT_BOX = { width: 480, height: 220 };
const Y_TICK_COUNT = 4;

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

interface Band {
  rowIndex: number;
  x: number;
  label: string;
}

interface SeriesLine {
  seriesKey: string;
  colorVar: string;
  line: string;
  area: string;
  points: Point[];
}

interface ChartGeometry {
  plot: PlotMetrics;
  ticks: TickMark[];
  bands: Band[];
  lines: SeriesLine[];
}

function buildGeometry(
  data: CategoricalDatum[],
  config: ChartConfig,
  visibleConfig: ChartConfig,
  accent: string,
  accentTo: string | undefined,
  width: number,
  height: number,
  metrics: ReturnType<typeof getChartMetrics>,
  textSize: LineChartTextSize,
  showAxisLabels: boolean,
): ChartGeometry {
  const reserve = AXIS_RESERVE_RATIO[textSize];
  const textAxisSize = showAxisLabels ? metrics.spacing * reserve.text : 0;
  const labelGap = showAxisLabels
    ? metrics.spacing * Y_AXIS_LABEL_GAP_RATIO[textSize]
    : 0;
  const tickAxisSize = showAxisLabels ? metrics.spacing * reserve.tick : 0;
  const topPadding = metrics.spacing * 3;

  const plot: PlotMetrics = {
    left: textAxisSize + labelGap,
    top: topPadding,
    width: Math.max(0, width - textAxisSize - labelGap),
    height: Math.max(0, height - topPadding - tickAxisSize),
    baselineY: height - tickAxisSize,
  };

  if (data.length === 0 || plot.width <= 0 || plot.height <= 0) {
    return { plot, ticks: [], bands: [], lines: [] };
  }

  const scaleConfig = visibleConfig.length > 0 ? visibleConfig : config;
  let maxValue = 0;
  for (const row of data) {
    for (const series of scaleConfig) {
      const value = numberOrZero(row[series.key]);
      if (value > maxValue) maxValue = value;
    }
  }

  const { niceMax, step } = computeNiceScale(maxValue, Y_TICK_COUNT);
  const tickCount = niceMax > 0 ? Math.round(niceMax / step) : 0;
  const valueScale = (value: number) =>
    niceMax > 0
      ? plot.baselineY - (value / niceMax) * plot.height
      : plot.baselineY;

  const ticks: TickMark[] = Array.from({ length: tickCount + 1 }, (_, i) => {
    const value = i * step;
    return { value, pos: valueScale(value) };
  });

  const xStep = data.length > 1 ? plot.width / (data.length - 1) : 0;
  const bands: Band[] = data.map((row, rowIndex) => ({
    rowIndex,
    x:
      data.length > 1
        ? plot.left + rowIndex * xStep
        : plot.left + plot.width / 2,
    label: String(row.x),
  }));

  const lines: SeriesLine[] = visibleConfig.map((series) => {
    const points: Point[] = bands.map((band, rowIndex) => ({
      x: band.x,
      y: valueScale(numberOrZero(data[rowIndex][series.key])),
    }));
    const line = points.length >= 2 ? catmullRomPath(points) : "";
    const area =
      line && points.length > 0
        ? `${line} L${points[points.length - 1].x.toFixed(2)},${plot.baselineY.toFixed(2)} L${points[0].x.toFixed(2)},${plot.baselineY.toFixed(2)} Z`
        : "";
    return {
      seriesKey: series.key,
      colorVar: seriesColor(
        config.indexOf(series),
        config.length,
        accent,
        accentTo,
      ),
      line,
      area,
      points,
    };
  });

  return { plot, ticks, bands, lines };
}

function nearestBandIndex(bands: Band[], pointerX: number): number | null {
  if (bands.length === 0) return null;
  let closest = 0;
  let closestDistance = Infinity;
  for (const band of bands) {
    const distance = Math.abs(band.x - pointerX);
    if (distance < closestDistance) {
      closestDistance = distance;
      closest = band.rowIndex;
    }
  }
  return closest;
}

export const LineChart = memo(
  forwardRef<HTMLDivElement, LineChartProps>(function LineChart(
    {
      data,
      config,
      accent,
      accentTo,
      strokeWidth = "md",
      showArea = false,
      dots = "none",
      legend,
      interactive = true,
      animate = false,
      textSize = "2xs",
      showAxisLabels = true,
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
    const plotRef = useRef<HTMLDivElement | null>(null);
    const tooltipRef = useRef<HTMLDivElement | null>(null);
    const { box, isMeasured } = useMeasuredBox(plotRef, DEFAULT_BOX);
    const [hiddenKeys, setHiddenKeys] = useState<Set<string>>(() => new Set());
    const [activeRowIndex, setActiveRowIndex] = useState<number | null>(null);
    const tooltipSize = useMeasuredSize(tooltipRef, activeRowIndex);
    const revealed = useReveal(animate && isMeasured);

    const metrics = getChartMetrics();
    const stroke = useMemo(() => getStrokeWidthPx(strokeWidth), [strokeWidth]);
    const dotRadius = stroke * DOT_RADIUS_STROKE_MULTIPLIER;
    const activeDotRadius = stroke * ACTIVE_DOT_RADIUS_STROKE_MULTIPLIER;
    const edgeBleed = Math.max(dots !== "none" ? dotRadius : 0, stroke / 2);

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

    const resolvedLegend: ChartLegendPosition =
      legend ?? (config.length > 1 ? "bottom" : "none");
    const isVerticalLegend =
      resolvedLegend === "left" || resolvedLegend === "right";
    const legendGap = metrics.spacing * LEGEND_GAP_RATIO[textSize];
    const activeBand =
      activeRowIndex !== null ? geometry.bands[activeRowIndex] : undefined;
    const activeRow =
      activeRowIndex !== null ? data[activeRowIndex] : undefined;
    const activeTopY =
      activeRowIndex !== null && geometry.lines.length > 0
        ? Math.min(
            ...geometry.lines.map(
              (line) =>
                line.points[activeRowIndex]?.y ?? geometry.plot.baselineY,
            ),
          )
        : geometry.plot.baselineY;
    const tooltipPosition = activeBand
      ? {
          left: clamp(
            activeBand.x - tooltipSize.width / 2,
            0,
            box.width - tooltipSize.width,
          ),
          top: activeTopY,
          transform: TOOLTIP_TRANSFORM,
        }
      : { left: 0, top: 0, transform: undefined };

    const legendNode = resolvedLegend !== "none" && (
      <ChartLegend
        config={config}
        hiddenKeys={hiddenKeys}
        onToggle={toggleSeries}
        accent={accent}
        accentTo={accentTo}
        textSize={textSize}
        vertical={isVerticalLegend}
        paddingLeft={geometry.plot.left}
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
            setActiveRowIndex(
              nearestBandIndex(geometry.bands, event.clientX - rect.left),
            );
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
            {geometry.ticks.map((tick) => (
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
                    x={0}
                    y={tick.pos}
                    textAnchor="start"
                    dominantBaseline="middle"
                    fill="currentColor"
                    className={cx(
                      TEXT_SIZE_CLASSES[textSize],
                      "text-foreground-medium",
                    )}
                  >
                    {tick.value.toLocaleString()}
                  </text>
                )}
              </g>
            ))}
            {animate && (
              <defs>
                <clipPath id={clipId}>
                  <rect
                    x={geometry.plot.left - edgeBleed}
                    y={0}
                    height={box.height}
                    style={{
                      width: revealed
                        ? Math.max(
                            0,
                            box.width - geometry.plot.left + edgeBleed * 2,
                          )
                        : 0,
                    }}
                    className="transition-[width] duration-slow ease-standard"
                  />
                </clipPath>
              </defs>
            )}
            {showArea && (
              <defs>
                {geometry.lines.map((line) => (
                  <linearGradient
                    key={line.seriesKey}
                    id={`${gradientId}-${line.seriesKey}`}
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop
                      offset="0%"
                      stopColor={line.colorVar}
                      stopOpacity="0.16"
                    />
                    <stop
                      offset="100%"
                      stopColor={line.colorVar}
                      stopOpacity="0"
                    />
                  </linearGradient>
                ))}
              </defs>
            )}
            <g clipPath={animate ? `url(#${clipId})` : undefined}>
              {showArea &&
                geometry.lines.map(
                  (line) =>
                    line.area && (
                      <path
                        key={line.seriesKey}
                        d={line.area}
                        fill={`url(#${gradientId}-${line.seriesKey})`}
                        stroke="none"
                      />
                    ),
                )}
              {geometry.lines.map(
                (line) =>
                  line.line && (
                    <path
                      key={line.seriesKey}
                      d={line.line}
                      fill="none"
                      stroke={line.colorVar}
                      style={{ strokeWidth: STROKE_WIDTH_VAR[strokeWidth] }}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  ),
              )}
              {dots === "all" &&
                geometry.lines.map((line) =>
                  line.points.map((point, index) => (
                    <circle
                      key={`${line.seriesKey}-${index}`}
                      cx={point.x}
                      cy={point.y}
                      r={dotRadius}
                      fill={line.colorVar}
                    />
                  )),
                )}
              {dots === "end" &&
                geometry.lines.map((line) => {
                  const point = line.points[line.points.length - 1];
                  if (!point) return null;
                  return (
                    <circle
                      key={line.seriesKey}
                      cx={point.x}
                      cy={point.y}
                      r={dotRadius}
                      fill={line.colorVar}
                    />
                  );
                })}
            </g>
            <line
              x1={geometry.plot.left}
              x2={box.width}
              y1={geometry.plot.baselineY}
              y2={geometry.plot.baselineY}
              stroke="currentColor"
              strokeWidth={1}
              className="text-border"
            />
            {showAxisLabels &&
              geometry.bands.map((band) => (
                <text
                  key={band.rowIndex}
                  x={band.x}
                  y={box.height - metrics.spacing}
                  textAnchor="middle"
                  fill="currentColor"
                  className={cx(
                    TEXT_SIZE_CLASSES[textSize],
                    "text-foreground-medium",
                  )}
                >
                  {band.label}
                </text>
              ))}
            {interactive && activeBand && (
              <line
                x1={activeBand.x}
                x2={activeBand.x}
                y1={geometry.plot.top}
                y2={geometry.plot.baselineY}
                stroke="currentColor"
                strokeWidth={1}
                strokeDasharray="3 3"
                className="text-foreground-low"
              />
            )}
            {interactive &&
              activeRowIndex !== null &&
              geometry.lines.map((line) => {
                const point = line.points[activeRowIndex];
                if (!point) return null;
                return (
                  <circle
                    key={line.seriesKey}
                    cx={point.x}
                    cy={point.y}
                    r={activeDotRadius}
                    fill={line.colorVar}
                  />
                );
              })}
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
                      style={{
                        backgroundColor: seriesColor(
                          config.indexOf(series),
                          config.length,
                          accent,
                          accentTo,
                        ),
                      }}
                    />
                    <span className="text-foreground-medium">
                      {series.label}
                    </span>
                    <span className="ml-auto font-medium tabular-nums">
                      {numberOrZero(activeRow[series.key]).toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
        {resolvedLegend === "right" && legendNode}
        {resolvedLegend === "bottom" && legendNode}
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

LineChart.displayName = "LineChart";
