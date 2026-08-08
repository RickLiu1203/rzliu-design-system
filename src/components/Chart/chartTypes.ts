import type { ComponentType, SVGProps } from "react";

export interface ChartSeriesConfig {
  /** Field read off each row in `data` for this series. */
  key: string;
  /** Legend and tooltip label. */
  label: string;
  /** Rendered next to the label in the legend. */
  icon?: ComponentType<SVGProps<SVGSVGElement>>;
}

export type ChartConfig = ChartSeriesConfig[];

/** Size of tick-value/category label text and legend text, from the
 * Typography scale. Shared by every chart that renders axis labels. */
export type ChartTextSize = "2xs" | "xs" | "sm";

/** Width of a chart's stroked lines, mapped to the --chart-stroke-sm/md/lg
 * tokens. Shared by every chart that strokes a path (lines, sparklines). */
export type ChartStrokeWidth = "sm" | "md" | "lg";

/** Donut ring thickness, mapped to the --chart-donut-thickness-sm/md/lg
 * tokens. */
export type ChartDonutThickness = "sm" | "md" | "lg";

/** Where the click-to-isolate legend renders relative to the plot, or
 * `"none"` to omit it entirely. */
export type ChartLegendPosition = "top" | "bottom" | "left" | "right" | "none";

export type CategoricalDatum = Record<string, string | number> & {
  x: string | number;
};
