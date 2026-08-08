const SELF_FADE_TINT_PERCENT = 80;

export function seriesColor(index: number, total: number, from: string, to?: string): string {
  if (total <= 1) return from;
  const resolvedTo =
    to ?? `color-mix(in oklab, ${from} ${SELF_FADE_TINT_PERCENT}%, var(--color-background))`;
  const percent = ((index / (total - 1)) * 100).toFixed(2);
  return `color-mix(in oklch, ${resolvedTo} ${percent}%, ${from})`;
}
