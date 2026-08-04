export function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

export function getFirstWeekdayOffset(
  year: number,
  month: number,
  firstDayOfWeek = 0,
): number {
  return (new Date(year, month, 1).getDay() - firstDayOfWeek + 7) % 7;
}

export function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function isSameDay(a: Date, b: Date): boolean {
  return startOfDay(a).getTime() === startOfDay(b).getTime();
}

export function addDays(date: Date, delta: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + delta);
}

export function addMonths(date: Date, delta: number): Date {
  return new Date(date.getFullYear(), date.getMonth() + delta, 1);
}

export function isBefore(a: Date, b: Date): boolean {
  return startOfDay(a).getTime() < startOfDay(b).getTime();
}

export function isAfter(a: Date, b: Date): boolean {
  return startOfDay(a).getTime() > startOfDay(b).getTime();
}

export function isDateOutOfRange(date: Date, min?: Date, max?: Date): boolean {
  return (min !== undefined && isBefore(date, min)) || (max !== undefined && isAfter(date, max));
}

export function clampToRange(date: Date, min?: Date, max?: Date): Date {
  if (min !== undefined && isBefore(date, min)) return startOfDay(min);
  if (max !== undefined && isAfter(date, max)) return startOfDay(max);
  return startOfDay(date);
}

export function getMonthLabel(year: number, month: number): string {
  return new Intl.DateTimeFormat(undefined, { month: "long", year: "numeric" }).format(
    new Date(year, month, 1),
  );
}

const MONTH_SHORT_FORMATTER = new Intl.DateTimeFormat(undefined, { month: "short" });

export function getMonthShortLabel(month: number): string {
  return MONTH_SHORT_FORMATTER.format(new Date(2000, month, 1));
}

export function isMonthOutOfRange(year: number, month: number, min?: Date, max?: Date): boolean {
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  return (min !== undefined && isBefore(lastDay, min)) || (max !== undefined && isAfter(firstDay, max));
}

export function isYearOutOfRange(year: number, min?: Date, max?: Date): boolean {
  const firstDay = new Date(year, 0, 1);
  const lastDay = new Date(year, 11, 31);
  return (min !== undefined && isBefore(lastDay, min)) || (max !== undefined && isAfter(firstDay, max));
}

const WEEKDAY_FORMATTER = new Intl.DateTimeFormat(undefined, { weekday: "short" });

export function getWeekdayLabels(firstDayOfWeek = 0): string[] {
  return Array.from({ length: 7 }, (_, i) =>
    WEEKDAY_FORMATTER.format(new Date(1970, 0, 4 + firstDayOfWeek + i)),
  );
}

export function toDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}
