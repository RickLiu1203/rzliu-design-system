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

export type CategoricalDatum = Record<string, string | number> & {
  x: string | number;
};
