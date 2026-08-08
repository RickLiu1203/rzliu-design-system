import { cx } from "../../lib/cx";
import { seriesColor } from "./seriesColor";
import { FOCUS_RING, TEXT_SIZE_CLASSES } from "./chartConstants";
import type { ChartConfig, ChartTextSize } from "./chartTypes";

export interface ChartLegendProps {
  config: ChartConfig;
  hiddenKeys: Set<string>;
  onToggle: (key: string) => void;
  accent: string;
  accentTo?: string;
  textSize: ChartTextSize;
  vertical: boolean;
  paddingLeft?: number;
}

export function ChartLegend({
  config,
  hiddenKeys,
  onToggle,
  accent,
  accentTo,
  textSize,
  vertical,
  paddingLeft,
}: ChartLegendProps) {
  return (
    <div
      className={cx(
        "shrink-0",
        vertical
          ? "flex flex-col items-start gap-1.5"
          : "flex flex-wrap items-center gap-x-4 gap-y-1.5",
      )}
      style={vertical ? undefined : { paddingLeft }}
    >
      {config.map((series, index) => {
        const isHidden = hiddenKeys.has(series.key);
        const Icon = series.icon;
        return (
          <button
            key={series.key}
            type="button"
            onClick={() => onToggle(series.key)}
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
              style={{
                backgroundColor: seriesColor(
                  index,
                  config.length,
                  accent,
                  accentTo,
                ),
              }}
            />
            {Icon && (
              <Icon className="size-icon-xs shrink-0" aria-hidden="true" />
            )}
            <span>{series.label}</span>
          </button>
        );
      })}
    </div>
  );
}
