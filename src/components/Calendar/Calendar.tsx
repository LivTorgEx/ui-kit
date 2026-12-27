"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent, ReactNode } from "react";
import type { VariantProps } from "class-variance-authority";
import { addMonths, format, isSameMonth, isToday, startOfMonth, subMonths } from "date-fns";
import { ChevronLeftIcon } from "../../icons/ChevronLeftIcon";
import { ChevronRightIcon } from "../../icons/ChevronRightIcon";
import { cn } from "../../utils/cn";
import {
  calendarDateKey,
  calendarDayLabeller,
  calendarKeyDate,
  calendarKeyTarget,
  calendarMonthDays,
  calendarMonthLabel,
  calendarTabStop,
  calendarWeekdays,
  calendarWeeks,
  hasNextMonth,
  hasPreviousMonth,
  isOutsideBounds,
  type CalendarWeekStart,
} from "./calendarGrid";
import {
  calendarBodyVariants,
  calendarCellVariants,
  calendarDayVariants,
  calendarHeaderVariants,
  calendarMonthLabelVariants,
  calendarNavButtonVariants,
  calendarWeekVariants,
  calendarWeekdayRowVariants,
  calendarWeekdayVariants,
  calendarWeeksVariants,
} from "./calendarVariants";

export type { CalendarWeekStart } from "./calendarGrid";

/** `sm`: date picker month with day buttons. `lg`: month panel with tall cells for content. */
export type CalendarSize = NonNullable<VariantProps<typeof calendarDayVariants>["size"]>;

/** What `renderDay` adds to a day cell. */
export interface CalendarDayRenderResult {
  /** Classes of the cell background, for example a profit or loss tint. */
  bgClassName?: string;
  bgStyle?: CSSProperties;
  /** Shown under the day number. */
  content?: ReactNode;
}

export interface CalendarProps {
  /** The shown month (any day in it). */
  month: Date;
  /** Called by the month buttons and by keyboard moves into another month. */
  onMonthChange: (month: Date) => void;
  /** Selected day, "yyyy-MM-dd" (local calendar day). */
  value?: string | null;
  /** Called with the picked day ("yyyy-MM-dd"). Without it the days are not selectable. */
  onChange?: (value: string) => void;
  /** First selectable day, "yyyy-MM-dd"; earlier days are disabled and the month buttons stop. */
  min?: string;
  /** Last selectable day, "yyyy-MM-dd"; later days are disabled and the month buttons stop. */
  max?: string;
  /** First day of the week: 0 Sunday (default), 1 Monday. */
  weekStartsOn?: CalendarWeekStart;
  /** BCP 47 locale of the month and weekday names; English when omitted. */
  locale?: string;
  /** Accessible name of the day grid. */
  ariaLabel: string;
  size?: CalendarSize;
  /** The days of the grid in order; defaults to the whole weeks around `month`. */
  days?: readonly Date[];
  /** Days of the weeks around `month` shown dimmed (default); `false` leaves their cells empty. */
  showOutsideDays?: boolean;
  /** Per-day background and content. */
  renderDay?: (day: Date, dateKey: string, inMonth: boolean) => CalendarDayRenderResult;
  /** Shown in place of the day grid, for example a loading skeleton. */
  placeholder?: ReactNode;
  className?: string;
  dayCellClassName?: string;
  /** Min-height classes of a day cell (the `lg` panel sets the row height with it). */
  dayCellMinHeightClassName?: string;
  previousMonthLabel?: string;
  nextMonthLabel?: string;
}

/**
 * A month grid: previous and next month buttons around the month name, a weekday header and
 * the days. With `onChange` it is a date picker: the days are buttons in a WAI-ARIA grid, with
 * `min`/`max` bounds, the selected day and today marked. Keyboard: arrows move by a day or a
 * week, Home/End to the week's ends, PageUp/PageDown by a month (Shift: a year), Enter or
 * Space picks; moving out of the month shows the new month. Without `onChange` it shows the
 * days with `renderDay` content (the `TradingCalendar` panel).
 */
export function Calendar({
  month,
  onMonthChange,
  value = null,
  onChange,
  min,
  max,
  weekStartsOn = 0,
  locale,
  ariaLabel,
  size = "sm",
  days: daysProp,
  showOutsideDays = true,
  renderDay,
  placeholder,
  className,
  dayCellClassName,
  dayCellMinHeightClassName,
  previousMonthLabel = "Previous month",
  nextMonthLabel = "Next month",
}: CalendarProps) {
  const selectable = onChange !== undefined;
  const [focusedKey, setFocusedKey] = useState<string | null>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  // Set by a keyboard move; the next render focuses the moved-to day (also in a new month).
  const focusPending = useRef(false);

  useEffect(() => {
    if (!focusPending.current || focusedKey === null) return;
    focusPending.current = false;
    gridRef.current?.querySelector<HTMLButtonElement>(`button[data-date="${focusedKey}"]`)?.focus();
  });

  const days = daysProp ?? calendarMonthDays(month, weekStartsOn);
  const weekdays = calendarWeekdays(weekStartsOn, locale);
  const dayLabel = calendarDayLabeller(locale);
  const monthKeys = days.filter((day) => isSameMonth(day, month)).map(calendarDateKey);
  const tabStop = selectable
    ? calendarTabStop([focusedKey, value, calendarDateKey(new Date())], monthKeys, min, max)
    : null;

  const showMonthOf = (day: Date) => {
    if (!isSameMonth(day, month)) onMonthChange(startOfMonth(day));
  };

  const pick = (day: Date, key: string) => {
    if (isOutsideBounds(key, min, max)) return;
    setFocusedKey(key);
    onChange?.(key);
    showMonthOf(day);
  };

  const moveFocus = (event: KeyboardEvent<HTMLButtonElement>, day: Date, key: string) => {
    const target = calendarKeyTarget(day, event.key, event.shiftKey, weekStartsOn, min, max);
    if (target === null) return;
    event.preventDefault();
    if (target === key) return;
    focusPending.current = true;
    setFocusedKey(target);
    showMonthOf(calendarKeyDate(target));
  };

  const renderCell = (day: Date) => {
    const key = calendarDateKey(day);
    const inMonth = isSameMonth(day, month);
    const cellRole = selectable ? "gridcell" : undefined;

    if (!inMonth && !showOutsideDays) {
      return (
        <div
          key={key}
          role={cellRole}
          className={cn(
            calendarCellVariants({ size, inMonth }),
            dayCellMinHeightClassName,
            dayCellClassName,
          )}
        />
      );
    }

    const today = isToday(day);
    const disabled = isOutsideBounds(key, min, max);
    const selected = value === key;
    const rendered = renderDay?.(day, key, inMonth) ?? {};
    const dayClassName = cn(
      calendarDayVariants({ size, inMonth, today, selected, disabled, interactive: selectable }),
    );

    return (
      <div
        key={key}
        role={cellRole}
        aria-selected={selectable ? selected : undefined}
        className={cn(
          calendarCellVariants({ size, inMonth }),
          rendered.bgClassName,
          dayCellMinHeightClassName,
          dayCellClassName,
        )}
        style={rendered.bgStyle}
      >
        {selectable ? (
          <button
            type="button"
            data-date={key}
            tabIndex={key === tabStop ? 0 : -1}
            aria-label={dayLabel(day)}
            aria-current={today ? "date" : undefined}
            aria-disabled={disabled ? true : undefined}
            onClick={() => pick(day, key)}
            onKeyDown={(event) => moveFocus(event, day, key)}
            onFocus={() => setFocusedKey(key)}
            className={dayClassName}
          >
            {format(day, "d")}
          </button>
        ) : (
          <div className={dayClassName}>{format(day, "d")}</div>
        )}
        {rendered.content}
      </div>
    );
  };

  return (
    <div className={cn("space-y-2", className)}>
      <div className={calendarHeaderVariants({ size })}>
        <button
          type="button"
          onClick={() => onMonthChange(subMonths(month, 1))}
          aria-label={previousMonthLabel}
          disabled={!hasPreviousMonth(month, min)}
          className={calendarNavButtonVariants({ size })}
        >
          <ChevronLeftIcon />
        </button>

        <p aria-live="polite" className={calendarMonthLabelVariants({ size })}>
          {calendarMonthLabel(month, locale)}
        </p>

        <button
          type="button"
          onClick={() => onMonthChange(addMonths(month, 1))}
          aria-label={nextMonthLabel}
          disabled={!hasNextMonth(month, max)}
          className={calendarNavButtonVariants({ size })}
        >
          <ChevronRightIcon />
        </button>
      </div>

      <div
        ref={gridRef}
        role={selectable ? "grid" : "group"}
        aria-label={ariaLabel}
        className={calendarBodyVariants({ size })}
      >
        <div role={selectable ? "row" : undefined} className={calendarWeekdayRowVariants({ size })}>
          {weekdays.map((weekday, index) => (
            <div
              key={index}
              role={selectable ? "columnheader" : undefined}
              aria-label={selectable ? weekday.long : undefined}
              className={calendarWeekdayVariants({ size })}
            >
              {size === "lg" ? (
                <>
                  <span className="sm:hidden">{weekday.narrow}</span>
                  <span className="hidden sm:inline">{weekday.short}</span>
                </>
              ) : (
                weekday.compact
              )}
            </div>
          ))}
        </div>

        {placeholder ?? (
          <div
            role={selectable ? "rowgroup" : undefined}
            className={calendarWeeksVariants({ size })}
          >
            {calendarWeeks(days).map((week, index) => (
              <div
                key={index}
                role={selectable ? "row" : undefined}
                className={calendarWeekVariants({ size })}
              >
                {week.map(renderCell)}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
