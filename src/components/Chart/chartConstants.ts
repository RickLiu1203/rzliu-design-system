import type { ChartTextSize } from "./chartTypes";

export const TEXT_SIZE_CLASSES: Record<ChartTextSize, string> = {
  "2xs": "text-2xs",
  xs: "text-xs",
  sm: "text-sm",
};

export const AXIS_RESERVE_RATIO: Record<
  ChartTextSize,
  { text: number; tick: number }
> = {
  "2xs": { text: 9, tick: 6 },
  xs: { text: 10, tick: 7 },
  sm: { text: 11, tick: 8 },
};

export const Y_AXIS_LABEL_GAP_RATIO: Record<ChartTextSize, number> = {
  "2xs": 2,
  xs: 2.5,
  sm: 3,
};

export const LEGEND_GAP_RATIO: Record<ChartTextSize, number> = {
  "2xs": 3.5,
  xs: 4,
  sm: 4.5,
};

export const TOOLTIP_OFFSET = 8;
export const TOOLTIP_TRANSFORM = `translateY(calc(-100% - ${TOOLTIP_OFFSET}px))`;

export const FOCUS_RING =
  "outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";
