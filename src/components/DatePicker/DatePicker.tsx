import { forwardRef, useId, useState } from "react";
import type { KeyboardEvent, ReactNode } from "react";
import { Asterisk, Calendar as CalendarIcon, X } from "lucide-react";
import { cx } from "../../lib/cx";
import { Popover } from "../Popover/Popover";
import { Calendar } from "../Calendar/Calendar";
import type { CalendarSize } from "../Calendar/Calendar";
import { formatDate } from "./datePickerFormat";
import "./DatePicker.css";

export type DatePickerSize = CalendarSize;

export interface DatePickerProps {
  /** Selected date. Pass alongside `onChange` to control the field. */
  value?: Date;
  /** Initial selected date for an uncontrolled field. */
  defaultValue?: Date;
  /** Fires with the newly selected day, or `undefined` when cleared. */
  onChange?: (date: Date | undefined) => void;
  /** Earliest selectable day, inclusive. */
  min?: Date;
  /** Latest selectable day, inclusive. Same treatment as `min`. */
  max?: Date;
  /** Marks individual dates as unselectable beyond the `min`/`max` bounds. */
  disabledDates?: (date: Date) => boolean;
  /** Shifts which weekday starts each row in the calendar, 0 (Sunday)
   * through 6 (Saturday). Defaults to Sunday. */
  firstDayOfWeek?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  /** Quick-select buttons rendered below the calendar (e.g. "Today").
   * Selecting one commits its date immediately and closes the calendar. */
  presets?: { label: string; value: Date }[];
  /** Maps to the control-sm/control-md/control-lg tokens from the Sizing foundation. */
  size?: DatePickerSize;
  /** Marks the field as failing validation. Swaps the border and error text
   * to the `--color-invalid` token -- pair it with `errorMessage`. */
  invalid?: boolean;
  /** Text rendered above the field, linked via `htmlFor`/`id`. */
  label?: ReactNode;
  /** Muted text rendered below the field. Hidden while `errorMessage` is set. */
  helperText?: ReactNode;
  /** Text rendered below the field in place of `helperText`. */
  errorMessage?: ReactNode;
  /** Marks the field as required and appends a `*` to `label`. */
  required?: boolean;
  /** Stretches the field to fill its container's width. Defaults to hugging
   * its own content (icon + placeholder/value text). */
  fullWidth?: boolean;
  /** Disables the trigger and prevents the calendar from opening. */
  disabled?: boolean;
  /** Shown in the field when no date is selected. */
  placeholder?: string;
  /** Applied to the field's outer container, not the trigger button. */
  className?: string;
  id?: string;
}

type BorderState = "neutral" | "focus" | "invalid";

const RING_COLOR_VAR: Record<BorderState, string> = {
  neutral: "var(--color-control-border)",
  focus: "var(--color-foreground-medium)",
  invalid: "var(--color-invalid)",
};

const OUTER_SIZE_CLASSES: Record<DatePickerSize, string> = {
  sm: "h-control-sm rounded-chip",
  md: "h-control-md rounded-control",
  lg: "h-control-lg rounded-control",
};

const INNER_SIZE_CLASSES: Record<DatePickerSize, string> = {
  sm: "rounded-chip-inset px-3.5 text-sm [&_svg]:size-icon-sm",
  md: "rounded-control-inset px-4.5 text-base [&_svg]:size-icon-md",
  lg: "rounded-control-inset px-5.5 text-lg [&_svg]:size-icon-lg",
};

const CONTENT_GAP_CLASSES: Record<DatePickerSize, string> = {
  sm: "gap-2.5",
  md: "gap-3",
  lg: "gap-3.5",
};

function getSelectionCloseDelay() {
  const raw = getComputedStyle(document.documentElement)
    .getPropertyValue("--transition-duration-bullet")
    .trim();
  const ms = parseFloat(raw);
  return Number.isNaN(ms) ? 200 : ms;
}

export const DatePicker = forwardRef<HTMLButtonElement, DatePickerProps>(
  function DatePicker(props, ref) {
    const {
      value,
      defaultValue,
      onChange,
      min,
      max,
      disabledDates,
      firstDayOfWeek,
      presets,
      size = "md",
      invalid = false,
      label,
      helperText,
      errorMessage,
      required = false,
      fullWidth = false,
      disabled = false,
      placeholder = "Select a date",
      className,
      id,
    } = props;

    const generatedId = useId();
    const fieldId = id ?? generatedId;
    const calendarId = `${fieldId}-calendar`;
    const noteId = errorMessage || helperText ? `${fieldId}-note` : undefined;

    const isControlled = "value" in props;
    const [internalValue, setInternalValue] = useState<Date | undefined>(
      defaultValue,
    );
    const committedValue = isControlled ? value : internalValue;

    const [isOpen, setIsOpen] = useState(false);
    const [isFocused, setIsFocused] = useState(false);

    const borderState: BorderState = invalid
      ? "invalid"
      : isFocused || isOpen
        ? "focus"
        : "neutral";
    const ringColor = RING_COLOR_VAR[borderState];
    const [backdropColor, setBackdropColor] = useState(ringColor);

    const commitValue = (next: Date | undefined) => {
      if (!isControlled) setInternalValue(next);
      onChange?.(next);
    };

    const handleClear = () => {
      commitValue(undefined);
    };

    const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
      if (event.key === "ArrowDown" && !isOpen) {
        event.preventDefault();
        setIsOpen(true);
      }
    };

    return (
      <div className={cx("flex flex-col gap-1", fullWidth && "w-full")}>
        {label && (
          <label
            htmlFor={fieldId}
            className={cx(
              "inline-flex items-center gap-0.5 text-sm transition-colors duration-normal ease-standard",
              isFocused || isOpen
                ? "text-foreground-medium"
                : "text-foreground-low",
            )}
          >
            {label}
            {required && <Asterisk aria-hidden="true" className="size-3" />}
          </label>
        )}
        <Popover
          wrapperClassName={cx(fullWidth && "w-full")}
          open={isOpen}
          onOpenChange={(next) => {
            if (!disabled) setIsOpen(next);
          }}
          closeOnAction={false}
          trigger={
            <div
              className={cx(
                "relative",
                fullWidth && "w-full",
                "has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-disabled",
                OUTER_SIZE_CLASSES[size],
                className,
              )}
            >
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0 rounded-[inherit]"
                style={{ backgroundColor: backdropColor }}
              />
              <div
                key={borderState}
                aria-hidden
                className="datepicker-ring-sweep pointer-events-none absolute inset-y-0 left-0 w-0 rounded-[inherit]"
                style={{ backgroundColor: ringColor }}
                onAnimationEnd={() => setBackdropColor(ringColor)}
              />
              <div
                className={cx(
                  "relative m-px flex h-[calc(100%-2px)] items-center bg-surface",
                  INNER_SIZE_CLASSES[size],
                  CONTENT_GAP_CLASSES[size],
                )}
              >
                <button
                  ref={ref}
                  type="button"
                  id={fieldId}
                  disabled={disabled}
                  role="combobox"
                  aria-haspopup="dialog"
                  aria-expanded={isOpen}
                  aria-controls={calendarId}
                  aria-invalid={invalid || undefined}
                  aria-describedby={noteId}
                  aria-required={required || undefined}
                  onFocus={(event) =>
                    setIsFocused(event.target.matches(":focus-visible"))
                  }
                  onBlur={() => setIsFocused(false)}
                  onKeyDown={handleKeyDown}
                  className={cx(
                    "flex min-w-0 flex-1 items-center text-left outline-none disabled:cursor-not-allowed",
                    CONTENT_GAP_CLASSES[size],
                  )}
                >
                  <CalendarIcon
                    aria-hidden="true"
                    className="shrink-0 text-foreground-low"
                  />
                  <span
                    className={cx(
                      "flex-1 truncate",
                      committedValue
                        ? "text-foreground-high"
                        : "text-foreground-low",
                    )}
                  >
                    {committedValue ? formatDate(committedValue) : placeholder}
                  </span>
                </button>
                {committedValue && !disabled && (
                  <button
                    type="button"
                    aria-label="Clear date"
                    onClick={(event) => {
                      event.stopPropagation();
                      handleClear();
                    }}
                    className="shrink-0 text-foreground-low transition-colors duration-rapid ease-standard hover:text-foreground-high"
                  >
                    <X />
                  </button>
                )}
              </div>
            </div>
          }
        >
          {({ close }) => (
            <Calendar
              id={calendarId}
              value={committedValue}
              onChange={(date) => {
                commitValue(date);
                window.setTimeout(close, getSelectionCloseDelay());
              }}
              min={min}
              max={max}
              disabledDates={disabledDates}
              firstDayOfWeek={firstDayOfWeek}
              size={size}
              disabled={disabled}
              presets={presets?.map((preset) => ({
                label: preset.label,
                date: preset.value,
              }))}
            />
          )}
        </Popover>
        {!isOpen && (errorMessage || helperText) && (
          <p
            id={noteId}
            className={cx(
              "text-sm",
              errorMessage ? "text-invalid" : "text-foreground-low",
            )}
          >
            {errorMessage || helperText}
          </p>
        )}
      </div>
    );
  },
);
