import { readCssNumber } from "../../lib/readCssNumber";
import type { ChartDonutThickness, ChartStrokeWidth } from "./chartTypes";

export interface ChartMetrics {
  spacing: number;
  barRadius: number;
  gap: number;
}

let metricsCache: ChartMetrics | null = null;

export function getChartMetrics(): ChartMetrics {
  if (!metricsCache) {
    metricsCache = {
      spacing: readCssNumber("--spacing", 4),
      barRadius: readCssNumber("--chart-bar-radius", 4),
      gap: readCssNumber("--chart-gap", 2),
    };
  }
  return metricsCache;
}

export const STROKE_WIDTH_VAR: Record<ChartStrokeWidth, string> = {
  sm: "var(--chart-stroke-sm)",
  md: "var(--chart-stroke-md)",
  lg: "var(--chart-stroke-lg)",
};

let strokeWidthPxCache: Record<ChartStrokeWidth, number> | null = null;

export function getStrokeWidthPx(strokeWidth: ChartStrokeWidth): number {
  if (!strokeWidthPxCache) {
    strokeWidthPxCache = {
      sm: readCssNumber("--chart-stroke-sm", 1.5),
      md: readCssNumber("--chart-stroke-md", 2.5),
      lg: readCssNumber("--chart-stroke-lg", 3.5),
    };
  }
  return strokeWidthPxCache[strokeWidth];
}

let donutThicknessRatioCache: Record<ChartDonutThickness, number> | null =
  null;

export function getDonutThicknessRatio(thickness: ChartDonutThickness): number {
  if (!donutThicknessRatioCache) {
    donutThicknessRatioCache = {
      sm: readCssNumber("--chart-donut-thickness-sm", 0.16),
      md: readCssNumber("--chart-donut-thickness-md", 0.28),
      lg: readCssNumber("--chart-donut-thickness-lg", 0.42),
    };
  }
  return donutThicknessRatioCache[thickness];
}
