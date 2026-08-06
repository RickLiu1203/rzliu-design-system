import {
  forwardRef,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import type { KeyboardEvent, ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cx } from "../../lib/cx";
import { Button } from "../Button/Button";
import { IconButton } from "../IconButton/IconButton";
import {
  addDays,
  addMonths,
  clampToRange,
  getDaysInMonth,
  getFirstWeekdayOffset,
  getMonthLabel,
  getMonthShortLabel,
  getWeekdayLabels,
  isAfter,
  isBefore,
  isDateOutOfRange,
  isMonthOutOfRange,
  isSameDay,
  isYearOutOfRange,
  startOfDay,
  toDateKey,
} from "./calendarDateMath";
import {
  createSlidePhysics,
  MAX_FRAME_DT,
  OPACITY_DIP,
  POSITION_DAMPING,
  POSITION_STIFFNESS,
  prefersReducedMotion,
  REST_EPSILON_POS,
  REST_EPSILON_VEL,
  SLIDE_DEPTH,
  springStep,
} from "./calendarSlidePhysics";

export type CalendarSize = "sm" | "md" | "lg";

export interface DateRange {
  /** Earliest date in the range, inclusive. */
  start: Date;
  /** Latest date in the range, inclusive. */
  end: Date;
}

interface CalendarBaseProps {
  /** Earliest selectable day, inclusive. Days before this render muted and
   * non-selectable, but remain keyboard-focusable so the boundary stays
   * perceivable. */
  min?: Date;
  /** Latest selectable day, inclusive. Same treatment as `min`. */
  max?: Date;
  /** Marks individual dates as unselectable beyond the `min`/`max` bounds --
   * e.g. blackout days. Muted the same way as an out-of-range day, and
   * stays keyboard-focusable for the same reason. */
  disabledDates?: (date: Date) => boolean;
  /** Shifts which weekday starts each row, 0 (Sunday) through 6 (Saturday).
   * Defaults to Sunday. */
  firstDayOfWeek?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  /** Renders a small label beneath a day's number (e.g. a price or a
   * badge). Return `null`/`undefined` for days with nothing to show --
   * the slot still reserves its line so every day cell in the grid stays
   * the same height. Not called for muted adjacent-month days. */
  renderDayLabel?: (date: Date) => ReactNode;
  /** Quick-select buttons rendered below the grid (e.g. "Today", "Last 7
   * days"). Selecting one calls `onChange` with `date`, exactly like
   * clicking that day -- subject to the same min/max/disabledDates
   * validation. The preset matching the current selection renders solid;
   * the rest render secondary. */
  presets?: { label: string; date: Date }[];
  /** Maps to the control-sm/control-md/control-lg tokens from the Sizing
   * foundation -- drives the day-cell footprint, matching Input/Dropdown/
   * IconButton at each step. */
  size?: CalendarSize;
  /** Disables the whole grid: both nav buttons and every day cell. */
  disabled?: boolean;
  /** Applied to the component's root element. */
  className?: string;
  id?: string;
}

export interface CalendarSingleProps extends CalendarBaseProps {
  /** Single-day selection. This is the default when `mode` is omitted. */
  mode?: "single";
  /** Selected date. Pass alongside `onChange` to control the field.
   * Compared at day granularity -- the time-of-day component is ignored. */
  value?: Date;
  /** Initial selected date for an uncontrolled calendar. */
  defaultValue?: Date;
  /** Fires with the newly selected day whenever a selectable day is clicked
   * or committed via Enter/Space. */
  onChange?: (date: Date) => void;
}

export interface CalendarRangeProps extends CalendarBaseProps {
  /** Two-click start/end range selection. The first click sets the range
   * start; a hover (or keyboard focus) preview shows the pending range
   * before the second click commits the end. Clicking before the current
   * start swaps the two so `start` is always the earlier date. */
  mode: "range";
  /** Selected range. Pass alongside `onChange` to control the field. Only
   * ever represents a *complete* range -- the in-progress picking gesture
   * is internal state, not reflected here. */
  value?: DateRange;
  /** Initial selected range for an uncontrolled calendar. */
  defaultValue?: DateRange;
  /** Fires with the completed range once both a start and end are picked. */
  onChange?: (range: DateRange) => void;
}

export type CalendarProps = CalendarSingleProps | CalendarRangeProps;

const CELL_BASE_CLASSES: Record<CalendarSize, string> = {
  sm: "w-control-sm rounded-chip text-sm",
  md: "w-control-md rounded-control text-base",
  lg: "w-control-lg rounded-control text-lg",
};

const CELL_HEIGHT_CLASSES: Record<CalendarSize, string> = {
  sm: "h-control-sm",
  md: "h-control-md",
  lg: "h-control-lg",
};

const CELL_MIN_HEIGHT_CLASSES: Record<CalendarSize, string> = {
  sm: "min-h-control-sm",
  md: "min-h-control-md",
  lg: "min-h-control-lg",
};

const WEEKDAY_HEADER_CLASSES: Record<CalendarSize, string> = {
  sm: "w-control-sm text-xs",
  md: "w-control-md text-sm",
  lg: "w-control-lg text-base",
};

const GRID_GAP_CLASSES: Record<CalendarSize, string> = {
  sm: "gap-1",
  md: "gap-1.5",
  lg: "gap-2",
};

const MONTH_LABEL_TEXT_CLASSES: Record<CalendarSize, string> = {
  sm: "text-sm",
  md: "text-base",
  lg: "text-lg",
};

const PICKER_CELL_CLASSES: Record<CalendarSize, string> = {
  sm: "rounded-chip text-sm",
  md: "rounded-control text-base",
  lg: "rounded-control text-lg",
};

type CalendarView = "days" | "months" | "years";

const GRID_WIDTH_STYLE: Record<CalendarSize, string> = {
  sm: "calc(7 * var(--spacing-control-sm) + 6 * var(--spacing))",
  md: "calc(7 * var(--spacing-control-md) + 6 * 1.5 * var(--spacing))",
  lg: "calc(7 * var(--spacing-control-lg) + 6 * 2 * var(--spacing))",
};

export const Calendar = forwardRef<HTMLDivElement, CalendarProps>(
  function Calendar(props, ref) {
    const {
      min,
      max,
      disabledDates,
      firstDayOfWeek = 0,
      renderDayLabel,
      presets,
      size = "md",
      disabled = false,
      className,
      id,
    } = props;
    const isRangeMode = props.mode === "range";
    const cellSizeClasses = cx(
      CELL_BASE_CLASSES[size],
      renderDayLabel
        ? CELL_MIN_HEIGHT_CLASSES[size]
        : CELL_HEIGHT_CLASSES[size],
    );

    const generatedId = useId();
    const rootId = id ?? generatedId;

    const [internalSingleValue, setInternalSingleValue] = useState<
      Date | undefined
    >(props.mode !== "range" ? props.defaultValue : undefined);
    const [internalRangeValue, setInternalRangeValue] = useState<
      DateRange | undefined
    >(props.mode === "range" ? props.defaultValue : undefined);

    let committedSingle: Date | undefined;
    let committedRange: DateRange | undefined;
    let onSingleChange: ((date: Date) => void) | undefined;
    let onRangeChange: ((range: DateRange) => void) | undefined;
    let isControlled: boolean;

    if (props.mode === "range") {
      isControlled = props.value !== undefined;
      committedRange = isControlled ? props.value : internalRangeValue;
      onRangeChange = props.onChange;
    } else {
      isControlled = props.value !== undefined;
      committedSingle = isControlled ? props.value : internalSingleValue;
      onSingleChange = props.onChange;
    }

    const today = startOfDay(new Date());
    const initialAnchor = isRangeMode ? committedRange?.start : committedSingle;

    const [focusedDate, setFocusedDate] = useState(() =>
      clampToRange(initialAnchor ?? today, min, max),
    );
    const [visibleMonth, setVisibleMonth] = useState(() => ({
      year: focusedDate.getFullYear(),
      month: focusedDate.getMonth(),
    }));

    const [pendingStart, setPendingStart] = useState<Date | null>(null);
    const [pickPhase, setPickPhase] = useState<"start" | "end">("start");
    const [hoverDate, setHoverDate] = useState<Date | null>(null);

    const [view, setView] = useState<CalendarView>("days");
    const [yearRangeStart, setYearRangeStart] = useState(
      () => Math.floor(focusedDate.getFullYear() / 12) * 12,
    );

    const dayButtonRefs = useRef(new Map<string, HTMLButtonElement>());
    const shouldFocusRef = useRef(false);

    const slideElRef = useRef<HTMLDivElement | null>(null);
    const slidePhysicsRef = useRef(createSlidePhysics());
    const slideRafRef = useRef<number | null>(null);
    const slideLastTimeRef = useRef<number | null>(null);

    const stopSlideLoop = () => {
      if (slideRafRef.current != null) {
        cancelAnimationFrame(slideRafRef.current);
        slideRafRef.current = null;
      }
      slideLastTimeRef.current = null;
    };

    const applySlideStyles = (el: HTMLDivElement, x: number) => {
      const settledFraction = 1 - Math.min(Math.abs(x) / SLIDE_DEPTH, 1);
      el.style.transform = `translateX(${x}px)`;
      el.style.opacity = String(1 - OPACITY_DIP * (1 - settledFraction));
    };

    const tickSlide = (now: number) => {
      const el = slideElRef.current;
      if (!el) {
        slideRafRef.current = null;
        return;
      }

      const last = slideLastTimeRef.current ?? now;
      const dt = Math.min((now - last) / 1000, MAX_FRAME_DT);
      slideLastTimeRef.current = now;

      const p = slidePhysicsRef.current;
      [p.x, p.xV] = springStep(
        p.x,
        p.xV,
        0,
        POSITION_STIFFNESS,
        POSITION_DAMPING,
        dt,
      );

      const atRest =
        Math.abs(p.x) < REST_EPSILON_POS && Math.abs(p.xV) < REST_EPSILON_VEL;
      if (atRest) {
        p.x = 0;
        p.xV = 0;
        el.style.transform = "";
        el.style.opacity = "";
        slideRafRef.current = null;
        slideLastTimeRef.current = null;
      } else {
        applySlideStyles(el, p.x);
        slideRafRef.current = requestAnimationFrame(tickSlide);
      }
    };

    const startSlideLoopIfNeeded = () => {
      if (slideRafRef.current == null) {
        slideLastTimeRef.current = null;
        slideRafRef.current = requestAnimationFrame(tickSlide);
      }
    };

    const launchSlide = (direction: 1 | -1) => {
      const el = slideElRef.current;
      if (!el || prefersReducedMotion()) return;
      const p = slidePhysicsRef.current;
      p.x = direction * SLIDE_DEPTH;
      p.xV = 0;
      applySlideStyles(el, p.x);
      startSlideLoopIfNeeded();
    };

    useLayoutEffect(() => {
      stopSlideLoop();
      const p = slidePhysicsRef.current;
      p.x = 0;
      p.xV = 0;
      if (slideElRef.current) {
        slideElRef.current.style.transform = "";
        slideElRef.current.style.opacity = "";
      }
    }, [view]);

    useLayoutEffect(() => stopSlideLoop, []);

    useEffect(() => {
      const year = focusedDate.getFullYear();
      const month = focusedDate.getMonth();
      setVisibleMonth((current) =>
        current.year === year && current.month === month
          ? current
          : { year, month },
      );
    }, [focusedDate]);

    useEffect(() => {
      if (!shouldFocusRef.current) return;
      const node = dayButtonRefs.current.get(toDateKey(focusedDate));
      if (!node) return;
      shouldFocusRef.current = false;
      node.focus();
    }, [focusedDate, visibleMonth]);

    const goToPreviousMonth = () => {
      setVisibleMonth((current) => {
        const next = addMonths(new Date(current.year, current.month, 1), -1);
        return { year: next.getFullYear(), month: next.getMonth() };
      });
    };

    const goToNextMonth = () => {
      setVisibleMonth((current) => {
        const next = addMonths(new Date(current.year, current.month, 1), 1);
        return { year: next.getFullYear(), month: next.getMonth() };
      });
    };

    const goToPreviousPeriod = () => {
      if (view === "days") goToPreviousMonth();
      else if (view === "months")
        setVisibleMonth((current) => ({ ...current, year: current.year - 1 }));
      else setYearRangeStart((start) => start - 12);
      launchSlide(-1);
    };

    const goToNextPeriod = () => {
      if (view === "days") goToNextMonth();
      else if (view === "months")
        setVisibleMonth((current) => ({ ...current, year: current.year + 1 }));
      else setYearRangeStart((start) => start + 12);
      launchSlide(1);
    };

    const openMonthsView = () => {
      if (disabled) return;
      setView("months");
    };

    const openYearsView = () => {
      if (disabled) return;
      setYearRangeStart(Math.floor(visibleMonth.year / 12) * 12);
      setView("years");
    };

    const handleHeaderLabelClick = () => {
      if (view === "days") openMonthsView();
      else if (view === "months") openYearsView();
    };

    const selectMonth = (month: number) => {
      if (disabled || isMonthOutOfRange(visibleMonth.year, month, min, max))
        return;
      setVisibleMonth((current) => ({ ...current, month }));
      setView("days");
      if (
        focusedDate.getFullYear() !== visibleMonth.year ||
        focusedDate.getMonth() !== month
      ) {
        const targetDay = Math.min(
          focusedDate.getDate(),
          getDaysInMonth(visibleMonth.year, month),
        );
        shouldFocusRef.current = true;
        setFocusedDate(
          clampToRange(new Date(visibleMonth.year, month, targetDay), min, max),
        );
      }
    };

    const selectYear = (year: number) => {
      if (disabled || isYearOutOfRange(year, min, max)) return;
      setVisibleMonth((current) => ({ ...current, year }));
      setView("months");
    };

    const handlePickerKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setView((current) => (current === "years" ? "months" : "days"));
      }
    };

    const moveFocus = (deltaDays: number) => {
      shouldFocusRef.current = true;
      setFocusedDate((current) => addDays(current, deltaDays));
    };

    const moveFocusTo = (date: Date) => {
      shouldFocusRef.current = true;
      setFocusedDate(date);
    };

    const commitSingle = (date: Date) => {
      if (!isControlled) setInternalSingleValue(date);
      onSingleChange?.(date);
    };

    const commitRange = (date: Date) => {
      if (pickPhase === "start") {
        setPendingStart(date);
        setPickPhase("end");
        return;
      }
      const anchor = pendingStart ?? date;
      const next: DateRange = isBefore(date, anchor)
        ? { start: date, end: anchor }
        : { start: anchor, end: date };
      if (!isControlled) setInternalRangeValue(next);
      onRangeChange?.(next);
      setPendingStart(null);
      setPickPhase("start");
      setHoverDate(null);
    };

    const commitSelection = (date: Date) => {
      if (disabled || isDateOutOfRange(date, min, max) || disabledDates?.(date))
        return;
      if (isRangeMode) commitRange(date);
      else commitSingle(date);
      shouldFocusRef.current = true;
      setFocusedDate(date);
    };

    const daysInMonth = getDaysInMonth(visibleMonth.year, visibleMonth.month);
    const monthLabel = getMonthLabel(visibleMonth.year, visibleMonth.month);

    const handleGridKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
      if (disabled) return;
      switch (event.key) {
        case "ArrowLeft":
          event.preventDefault();
          moveFocus(-1);
          break;
        case "ArrowRight":
          event.preventDefault();
          moveFocus(1);
          break;
        case "ArrowUp":
          event.preventDefault();
          moveFocus(-7);
          break;
        case "ArrowDown":
          event.preventDefault();
          moveFocus(7);
          break;
        case "Home":
          event.preventDefault();
          moveFocusTo(new Date(visibleMonth.year, visibleMonth.month, 1));
          break;
        case "End":
          event.preventDefault();
          moveFocusTo(
            new Date(visibleMonth.year, visibleMonth.month, daysInMonth),
          );
          break;
        case "Enter":
        case " ":
          event.preventDefault();
          commitSelection(focusedDate);
          break;
        case "Escape":
          if (isRangeMode && pickPhase === "end") {
            event.preventDefault();
            setPickPhase("start");
            setPendingStart(null);
            setHoverDate(null);
          }
          break;
        default:
          break;
      }
    };

    const leadingOffset = getFirstWeekdayOffset(
      visibleMonth.year,
      visibleMonth.month,
      firstDayOfWeek,
    );
    const trailingCount = 42 - (leadingOffset + daysInMonth);
    const focusedMatchesVisibleMonth =
      focusedDate.getFullYear() === visibleMonth.year &&
      focusedDate.getMonth() === visibleMonth.month;
    const weekdayLabels = getWeekdayLabels(firstDayOfWeek);

    const rangeStartForDisplay = isRangeMode
      ? pickPhase === "end"
        ? pendingStart
        : (committedRange?.start ?? null)
      : null;
    const rangeEndForDisplay = isRangeMode
      ? pickPhase === "end"
        ? null
        : (committedRange?.end ?? null)
      : null;
    const previewAnchor =
      isRangeMode && pickPhase === "end" ? (hoverDate ?? focusedDate) : null;
    const previewLow =
      rangeStartForDisplay && previewAnchor
        ? isBefore(previewAnchor, rangeStartForDisplay)
          ? previewAnchor
          : rangeStartForDisplay
        : null;
    const previewHigh =
      rangeStartForDisplay && previewAnchor
        ? isBefore(previewAnchor, rangeStartForDisplay)
          ? rangeStartForDisplay
          : previewAnchor
        : null;

    const cells: ReactNode[] = [];

    for (let i = 0; i < leadingOffset; i += 1) {
      const day =
        getDaysInMonth(visibleMonth.year, visibleMonth.month - 1) -
        leadingOffset +
        i +
        1;
      cells.push(
        <div
          key={`lead-${i}`}
          aria-hidden="true"
          className={cx(
            "flex select-none items-center justify-center pointer-events-none text-foreground-low",
            cellSizeClasses,
          )}
        >
          {day}
        </div>,
      );
    }

    for (let day = 1; day <= daysInMonth; day += 1) {
      const cellDate = new Date(visibleMonth.year, visibleMonth.month, day);
      const isToday = isSameDay(cellDate, today);
      const isUnavailable =
        isDateOutOfRange(cellDate, min, max) ||
        (disabledDates?.(cellDate) ?? false);
      const isFocusable = focusedMatchesVisibleMonth
        ? isSameDay(cellDate, focusedDate)
        : day === 1;

      const isRangeStart = rangeStartForDisplay
        ? isSameDay(cellDate, rangeStartForDisplay)
        : false;
      const isRangeEnd = rangeEndForDisplay
        ? isSameDay(cellDate, rangeEndForDisplay)
        : false;
      const isCommittedBetween =
        rangeStartForDisplay && rangeEndForDisplay
          ? isAfter(cellDate, rangeStartForDisplay) &&
            isBefore(cellDate, rangeEndForDisplay)
          : false;
      const isPreviewEnd = previewAnchor
        ? isSameDay(cellDate, previewAnchor)
        : false;
      const isPreviewBetween =
        previewLow && previewHigh
          ? isAfter(cellDate, previewLow) && isBefore(cellDate, previewHigh)
          : false;

      const isSelected = isRangeMode
        ? isRangeStart || isRangeEnd
        : committedSingle
          ? isSameDay(cellDate, committedSingle)
          : false;
      const isFilled = isSelected || isCommittedBetween;

      cells.push(
        <button
          key={toDateKey(cellDate)}
          type="button"
          role="gridcell"
          ref={(node) => {
            const key = toDateKey(cellDate);
            if (node) dayButtonRefs.current.set(key, node);
            else dayButtonRefs.current.delete(key);
          }}
          tabIndex={isFocusable ? 0 : -1}
          aria-selected={isFilled}
          aria-disabled={isUnavailable || undefined}
          aria-current={isToday ? "date" : undefined}
          disabled={disabled}
          onClick={() => commitSelection(cellDate)}
          onMouseEnter={isRangeMode ? () => setHoverDate(cellDate) : undefined}
          className={cx(
            "relative flex transition-colors duration-rapid ease-standard",
            renderDayLabel
              ? "flex-col items-center justify-center gap-0.5 py-1"
              : "items-center justify-center",
            "outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
            cellSizeClasses,
            isSelected
              ? "bg-solid text-solid-foreground"
              : isCommittedBetween
                ? "bg-surface-selected text-foreground-high"
                : isUnavailable
                  ? "text-foreground-low"
                  : isPreviewEnd
                    ? "bg-overlay-active text-foreground-high"
                    : isPreviewBetween
                      ? "bg-overlay-hover text-foreground-high"
                      : isToday
                        ? "border border-foreground-medium font-medium text-foreground-high"
                        : "text-foreground-high",
            !disabled &&
              (isUnavailable ? "cursor-not-allowed" : "cursor-pointer"),
            !disabled &&
              !isUnavailable &&
              (isSelected ? "hover:bg-solid-hover" : "hover:bg-overlay-hover"),
          )}
        >
          <span className={cx("leading-none", isUnavailable && "line-through")}>
            {day}
          </span>
          {renderDayLabel &&
            (() => {
              const content = isUnavailable ? null : renderDayLabel(cellDate);
              return (
                <span
                  className={cx(
                    "text-2xs leading-none tabular-nums",
                    content == null && "invisible",
                  )}
                >
                  {content ?? " "}
                </span>
              );
            })()}
        </button>,
      );
    }

    for (let i = 0; i < trailingCount; i += 1) {
      cells.push(
        <div
          key={`trail-${i}`}
          aria-hidden="true"
          className={cx(
            "flex select-none items-center justify-center pointer-events-none text-foreground-low",
            cellSizeClasses,
          )}
        >
          {i + 1}
        </div>,
      );
    }

    const weeks = Array.from({ length: 6 }, (_, week) =>
      cells.slice(week * 7, week * 7 + 7),
    );

    const monthCells: ReactNode[] = [];
    for (let month = 0; month < 12; month += 1) {
      const isCurrentMonth = month === visibleMonth.month;
      const isTodayMonth =
        visibleMonth.year === today.getFullYear() && month === today.getMonth();
      const isMonthDisabled =
        disabled || isMonthOutOfRange(visibleMonth.year, month, min, max);
      monthCells.push(
        <button
          key={month}
          type="button"
          role="gridcell"
          aria-selected={isCurrentMonth}
          aria-current={isTodayMonth ? "date" : undefined}
          disabled={isMonthDisabled}
          onClick={() => selectMonth(month)}
          className={cx(
            "flex w-full items-center justify-center transition-colors duration-rapid ease-standard",
            "outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
            PICKER_CELL_CLASSES[size],
            CELL_HEIGHT_CLASSES[size],
            isCurrentMonth
              ? "bg-solid text-solid-foreground"
              : isMonthDisabled
                ? "text-foreground-low"
                : isTodayMonth
                  ? "border border-foreground-medium font-medium text-foreground-high"
                  : "text-foreground-high",
            !disabled &&
              (isMonthDisabled ? "cursor-not-allowed" : "cursor-pointer"),
            !disabled &&
              !isMonthDisabled &&
              (isCurrentMonth
                ? "hover:bg-solid-hover"
                : "hover:bg-overlay-hover"),
          )}
        >
          {getMonthShortLabel(month)}
        </button>,
      );
    }
    const monthRows = Array.from({ length: 3 }, (_, row) =>
      monthCells.slice(row * 4, row * 4 + 4),
    );

    const yearCells: ReactNode[] = [];
    for (let i = 0; i < 12; i += 1) {
      const year = yearRangeStart + i;
      const isCurrentYear = year === visibleMonth.year;
      const isTodayYear = year === today.getFullYear();
      const isYearDisabled = disabled || isYearOutOfRange(year, min, max);
      yearCells.push(
        <button
          key={year}
          type="button"
          role="gridcell"
          aria-selected={isCurrentYear}
          aria-current={isTodayYear ? "date" : undefined}
          disabled={isYearDisabled}
          onClick={() => selectYear(year)}
          className={cx(
            "flex w-full items-center justify-center transition-colors duration-rapid ease-standard",
            "outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
            PICKER_CELL_CLASSES[size],
            CELL_HEIGHT_CLASSES[size],
            isCurrentYear
              ? "bg-solid text-solid-foreground"
              : isYearDisabled
                ? "text-foreground-low"
                : isTodayYear
                  ? "border border-foreground-medium font-medium text-foreground-high"
                  : "text-foreground-high",
            !disabled &&
              (isYearDisabled ? "cursor-not-allowed" : "cursor-pointer"),
            !disabled &&
              !isYearDisabled &&
              (isCurrentYear
                ? "hover:bg-solid-hover"
                : "hover:bg-overlay-hover"),
          )}
        >
          {year}
        </button>,
      );
    }
    const yearRows = Array.from({ length: 3 }, (_, row) =>
      yearCells.slice(row * 4, row * 4 + 4),
    );

    const headerLabel =
      view === "days"
        ? monthLabel
        : view === "months"
          ? String(visibleMonth.year)
          : `${yearRangeStart}–${yearRangeStart + 11}`;
    const previousLabel =
      view === "days"
        ? "Previous month"
        : view === "months"
          ? "Previous year"
          : "Previous 12 years";
    const nextLabel =
      view === "days"
        ? "Next month"
        : view === "months"
          ? "Next year"
          : "Next 12 years";

    return (
      <div
        ref={ref}
        id={rootId}
        style={{ width: GRID_WIDTH_STYLE[size] }}
        className={cx(
          "inline-flex flex-col gap-3",
          disabled && "pointer-events-none cursor-not-allowed opacity-disabled",
          className,
        )}
      >
        <div className="flex items-center justify-between">
          <IconButton
            variant="ghost"
            size={size}
            icon={<ChevronLeft />}
            aria-label={previousLabel}
            disabled={disabled}
            onClick={goToPreviousPeriod}
          />
          <button
            type="button"
            aria-live="polite"
            disabled={disabled || view === "years"}
            onClick={handleHeaderLabelClick}
            className={cx(
              "rounded-chip px-2 font-medium text-foreground-high transition-colors duration-rapid ease-standard",
              "outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
              MONTH_LABEL_TEXT_CLASSES[size],
              view !== "years" &&
                !disabled &&
                "cursor-pointer hover:bg-overlay-hover",
            )}
          >
            {headerLabel}
          </button>
          <IconButton
            variant="ghost"
            size={size}
            icon={<ChevronRight />}
            aria-label={nextLabel}
            disabled={disabled}
            onClick={goToNextPeriod}
          />
        </div>

        {view === "days" && (
          <div key="days" className="flex flex-col gap-3">
            <div
              role="row"
              className={cx("grid grid-cols-7", GRID_GAP_CLASSES[size])}
            >
              {weekdayLabels.map((label, index) => (
                <div
                  key={index}
                  role="columnheader"
                  className={cx(
                    "flex items-center justify-center text-foreground-medium",
                    WEEKDAY_HEADER_CLASSES[size],
                  )}
                >
                  {label}
                </div>
              ))}
            </div>

            <div
              ref={slideElRef}
              role="grid"
              aria-label={monthLabel}
              onKeyDown={handleGridKeyDown}
              onMouseLeave={isRangeMode ? () => setHoverDate(null) : undefined}
              className={cx(
                "flex flex-col will-change-transform",
                GRID_GAP_CLASSES[size],
              )}
            >
              {weeks.map((week, weekIndex) => (
                <div
                  key={weekIndex}
                  role="row"
                  className={cx("grid grid-cols-7", GRID_GAP_CLASSES[size])}
                >
                  {week}
                </div>
              ))}
            </div>
          </div>
        )}

        {view === "months" && (
          <div
            key="months"
            ref={slideElRef}
            role="grid"
            aria-label={headerLabel}
            onKeyDown={handlePickerKeyDown}
            className={cx(
              "flex w-full flex-col will-change-transform",
              GRID_GAP_CLASSES[size],
            )}
          >
            {monthRows.map((row, rowIndex) => (
              <div
                key={rowIndex}
                role="row"
                className={cx(
                  "grid w-full grid-cols-4",
                  GRID_GAP_CLASSES[size],
                )}
              >
                {row}
              </div>
            ))}
          </div>
        )}

        {view === "years" && (
          <div
            key="years"
            ref={slideElRef}
            role="grid"
            aria-label={headerLabel}
            onKeyDown={handlePickerKeyDown}
            className={cx(
              "flex w-full flex-col will-change-transform",
              GRID_GAP_CLASSES[size],
            )}
          >
            {yearRows.map((row, rowIndex) => (
              <div
                key={rowIndex}
                role="row"
                className={cx(
                  "grid w-full grid-cols-4",
                  GRID_GAP_CLASSES[size],
                )}
              >
                {row}
              </div>
            ))}
          </div>
        )}

        {view === "days" && presets && presets.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {presets.map((preset) => {
              const isActive =
                !isRangeMode && committedSingle
                  ? isSameDay(preset.date, committedSingle)
                  : false;
              return (
                <Button
                  key={preset.label}
                  type="button"
                  variant={isActive ? "solid" : "secondary"}
                  size="sm"
                  disabled={disabled}
                  onClick={() => commitSelection(preset.date)}
                >
                  {preset.label}
                </Button>
              );
            })}
          </div>
        )}
      </div>
    );
  },
);
