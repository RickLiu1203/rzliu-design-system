import { forwardRef, useEffect, useId, useRef, useState } from "react";
import type {
  KeyboardEvent,
  MouseEvent as ReactMouseEvent,
  ReactNode,
} from "react";
import { Asterisk, Check, ChevronDown } from "lucide-react";
import "./Dropdown.css";

export type DropdownSize = "sm" | "md" | "lg";

export interface DropdownOption {
  /** Value passed to `onChange` and used to match against `value`/`defaultValue`. */
  value: string;
  /** Content rendered for the option, both in the trigger and the listbox. */
  label: ReactNode;
  /** Removes the option from keyboard/pointer selection. */
  disabled?: boolean;
}

export interface DropdownProps {
  /** The full set of selectable options. */
  options: DropdownOption[];
  /** Selected value. Pass alongside `onChange` to control the field. */
  value?: string;
  /** Initial selected value for an uncontrolled field. */
  defaultValue?: string;
  /** Fires with the newly selected option's value. */
  onChange?: (value: string) => void;
  /** Shown in the trigger when no option is selected. */
  placeholder?: ReactNode;
  /** Maps to the control-sm/control-md/control-lg tokens from the Sizing foundation. */
  size?: DropdownSize;
  /** Marks the field as failing validation. Swaps the border and error text
   * to the `--color-invalid` token -- pair it with `errorMessage`. */
  invalid?: boolean;
  /** Text rendered above the field, linked via `htmlFor`/`id`. */
  label?: ReactNode;
  /** Muted text rendered below the field. Hidden while `errorMessage` is set. */
  helperText?: ReactNode;
  /** Text rendered below the field in place of `helperText`. Intended to be
   * paired with `invalid` but does not set it automatically. */
  errorMessage?: ReactNode;
  /** Marks the field as required and appends a `*` to `label`. */
  required?: boolean;
  /** Disables the trigger and prevents the listbox from opening. */
  disabled?: boolean;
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

const OUTER_SIZE_CLASSES: Record<DropdownSize, string> = {
  sm: "h-control-sm rounded-chip",
  md: "h-control-md rounded-control",
  lg: "h-control-lg rounded-control",
};

const INNER_SIZE_CLASSES: Record<DropdownSize, string> = {
  sm: "rounded-chip-inset px-3.5 text-sm [&_svg]:size-icon-sm",
  md: "rounded-control-inset px-4.5 text-base [&_svg]:size-icon-md",
  lg: "rounded-control-inset px-5.5 text-lg [&_svg]:size-icon-lg",
};

const CONTENT_GAP_CLASSES: Record<DropdownSize, string> = {
  sm: "gap-1.5",
  md: "gap-2",
  lg: "gap-2.5",
};

const MENU_RADIUS_CLASSES: Record<DropdownSize, string> = {
  sm: "rounded-chip",
  md: "rounded-control",
  lg: "rounded-control",
};

const MENU_PADDING_CLASSES: Record<DropdownSize, string> = {
  sm: "p-1",
  md: "p-1.5",
  lg: "p-2",
};

const OPTION_SIZE_CLASSES: Record<DropdownSize, string> = {
  sm: "px-2.5 py-1.5 text-sm [&_svg]:size-icon-sm",
  md: "px-3 py-2 text-base [&_svg]:size-icon-md",
  lg: "px-3.5 py-2.5 text-lg [&_svg]:size-icon-lg",
};

const OPTION_RADIUS_CLASSES: Record<DropdownSize, string> = {
  sm: "rounded-chip-inset",
  md: "rounded-control-inset",
  lg: "rounded-control-inset",
};

function cx(...classes: Array<string | false | undefined>) {
  return classes.filter(Boolean).join(" ");
}

export const Dropdown = forwardRef<HTMLButtonElement, DropdownProps>(
  function Dropdown(
    {
      options,
      value,
      defaultValue,
      onChange,
      placeholder = "Select an option",
      size = "md",
      invalid = false,
      label,
      helperText,
      errorMessage,
      required = false,
      disabled = false,
      className,
      id,
    },
    ref,
  ) {
    const generatedId = useId();
    const fieldId = id ?? generatedId;
    const listboxId = `${fieldId}-listbox`;
    const noteId = errorMessage || helperText ? `${fieldId}-note` : undefined;

    const isControlled = value !== undefined;
    const [internalValue, setInternalValue] = useState(defaultValue);
    const selectedValue = isControlled ? value : internalValue;
    const selectedIndex = options.findIndex((o) => o.value === selectedValue);
    const selectedOption =
      selectedIndex >= 0 ? options[selectedIndex] : undefined;

    const [isOpen, setIsOpen] = useState(false);
    const [isMenuMounted, setIsMenuMounted] = useState(false);
    const [isClosing, setIsClosing] = useState(false);
    const [isFocused, setIsFocused] = useState(false);
    const [highlightedIndex, setHighlightedIndex] = useState(0);

    const containerRef = useRef<HTMLDivElement>(null);
    const optionRefs = useRef<Array<HTMLLIElement | null>>([]);

    const borderState: BorderState = invalid
      ? "invalid"
      : isFocused || isOpen
        ? "focus"
        : "neutral";
    const ringColor = RING_COLOR_VAR[borderState];
    const [backdropColor, setBackdropColor] = useState(ringColor);

    useEffect(() => {
      if (isOpen) {
        setIsClosing(false);
        setIsMenuMounted(true);
      } else {
        setIsClosing(true);
      }
    }, [isOpen]);

    useEffect(() => {
      if (!isOpen) return;
      const handlePointerDown = (event: globalThis.MouseEvent) => {
        if (!containerRef.current?.contains(event.target as Node)) {
          setIsOpen(false);
        }
      };
      document.addEventListener("mousedown", handlePointerDown);
      return () => document.removeEventListener("mousedown", handlePointerDown);
    }, [isOpen]);

    useEffect(() => {
      if (isOpen) {
        setHighlightedIndex(selectedIndex >= 0 ? selectedIndex : 0);
      }
    }, [isOpen, selectedIndex]);

    useEffect(() => {
      if (isOpen) {
        optionRefs.current[highlightedIndex]?.scrollIntoView({
          block: "nearest",
        });
      }
    }, [isOpen, highlightedIndex]);

    const commitSelection = (index: number) => {
      const option = options[index];
      if (!option || option.disabled) return;
      if (!isControlled) setInternalValue(option.value);
      onChange?.(option.value);
      setIsOpen(false);
    };

    const moveHighlight = (direction: 1 | -1) => {
      setHighlightedIndex((current) => {
        let next = current;
        for (let step = 0; step < options.length; step += 1) {
          next = (next + direction + options.length) % options.length;
          if (!options[next]?.disabled) return next;
        }
        return current;
      });
    };

    const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
      switch (event.key) {
        case "ArrowDown":
          event.preventDefault();
          if (!isOpen) setIsOpen(true);
          else moveHighlight(1);
          break;
        case "ArrowUp":
          event.preventDefault();
          if (!isOpen) setIsOpen(true);
          else moveHighlight(-1);
          break;
        case "Home":
          if (isOpen) {
            event.preventDefault();
            setHighlightedIndex(0);
          }
          break;
        case "End":
          if (isOpen) {
            event.preventDefault();
            setHighlightedIndex(options.length - 1);
          }
          break;
        case "Enter":
        case " ":
          event.preventDefault();
          if (isOpen) commitSelection(highlightedIndex);
          else setIsOpen(true);
          break;
        case "Escape":
          if (isOpen) {
            event.preventDefault();
            setIsOpen(false);
          }
          break;
        case "Tab":
          setIsOpen(false);
          break;
        default:
          break;
      }
    };

    const handleOptionClick = (event: ReactMouseEvent, index: number) => {
      event.preventDefault();
      commitSelection(index);
    };

    return (
      <div className="flex w-full flex-col gap-1" ref={containerRef}>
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
        <div
          className={cx(
            "relative w-full",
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
            className="dropdown-ring-sweep pointer-events-none absolute inset-y-0 left-0 w-0 rounded-[inherit]"
            style={{ backgroundColor: ringColor }}
            onAnimationEnd={() => setBackdropColor(ringColor)}
          />
          <button
            ref={ref}
            type="button"
            id={fieldId}
            disabled={disabled}
            role="combobox"
            aria-haspopup="listbox"
            aria-expanded={isOpen}
            aria-controls={listboxId}
            aria-invalid={invalid || undefined}
            aria-describedby={noteId}
            aria-required={required || undefined}
            onClick={() => setIsOpen((open) => !open)}
            onFocus={(event) =>
              setIsFocused(event.target.matches(":focus-visible"))
            }
            onBlur={() => setIsFocused(false)}
            onKeyDown={handleKeyDown}
            className={cx(
              "absolute inset-px flex items-center bg-surface text-left outline-none disabled:cursor-not-allowed",
              INNER_SIZE_CLASSES[size],
              CONTENT_GAP_CLASSES[size],
            )}
          >
            <span
              className={cx(
                "flex-1 truncate",
                selectedOption ? "text-foreground-high" : "text-foreground-low",
              )}
            >
              {selectedOption ? selectedOption.label : placeholder}
            </span>
            <ChevronDown
              aria-hidden="true"
              className={cx(
                "shrink-0 text-foreground-low transition-transform duration-rapid ease-standard",
                isOpen && "rotate-180",
              )}
            />
          </button>
          {isMenuMounted && (
            <ul
              id={listboxId}
              role="listbox"
              tabIndex={-1}
              aria-activedescendant={
                options[highlightedIndex]
                  ? `${listboxId}-${highlightedIndex}`
                  : undefined
              }
              onAnimationEnd={() => {
                if (isClosing) setIsMenuMounted(false);
              }}
              className={cx(
                isClosing ? "dropdown-menu-exit" : "dropdown-menu-enter",
                "absolute inset-x-0 top-full z-dropdown mt-1 max-h-64 overflow-auto border border-border bg-raised",
                MENU_RADIUS_CLASSES[size],
                MENU_PADDING_CLASSES[size],
              )}
            >
              {options.map((option, index) => {
                const isSelected = option.value === selectedValue;
                const isHighlighted = index === highlightedIndex;
                return (
                  <li
                    key={option.value}
                    id={`${listboxId}-${index}`}
                    ref={(node) => {
                      optionRefs.current[index] = node;
                    }}
                    role="option"
                    aria-selected={isSelected}
                    aria-disabled={option.disabled || undefined}
                    onMouseEnter={() =>
                      !option.disabled && setHighlightedIndex(index)
                    }
                    onMouseDown={(event) => handleOptionClick(event, index)}
                    className={cx(
                      "flex cursor-pointer items-center justify-between",
                      OPTION_SIZE_CLASSES[size],
                      OPTION_RADIUS_CLASSES[size],
                      CONTENT_GAP_CLASSES[size],
                      option.disabled
                        ? "cursor-not-allowed text-foreground-low opacity-disabled"
                        : "text-foreground-high",
                      isHighlighted && !option.disabled && "bg-overlay-hover",
                    )}
                  >
                    <span className="truncate">{option.label}</span>
                    {isSelected && (
                      <Check aria-hidden="true" className="shrink-0" />
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
        {(errorMessage || helperText) && (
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
