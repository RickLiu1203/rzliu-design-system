export function readCssNumber(name: string, fallback: number): number {
  const raw = getComputedStyle(document.documentElement)
    .getPropertyValue(name)
    .trim();
  const value = parseFloat(raw);
  return Number.isNaN(value) ? fallback : value;
}
