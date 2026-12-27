import {
  addDays,
  addMonths,
  addYears,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  parseISO,
  startOfMonth,
  startOfWeek,
  subMonths,
} from "date-fns";

/** First day of the week: 0 = Sunday, 1 = Monday. */
export type CalendarWeekStart = 0 | 1;

/** The names of one weekday, for the grid header. */
export interface CalendarWeekday {
  /** One letter, e.g. "M". */
  narrow: string;
  /** Two letters (default locale) or the locale's short name, e.g. "Mo". */
  compact: string;
  /** e.g. "Mon". */
  short: string;
  /** e.g. "Monday". */
  long: string;
}

/** A Sunday, the start of the weekday names. */
const REFERENCE_SUNDAY = new Date(2023, 0, 1);

/** A calendar day as "yyyy-MM-dd" in local time (the grid's date keys and values). */
export function calendarDateKey(day: Date): string {
  return format(day, "yyyy-MM-dd");
}

/** The local day of a "yyyy-MM-dd" key. */
export function calendarKeyDate(key: string): Date {
  return parseISO(key);
}

/** The whole weeks around `month`, starting on `weekStartsOn`. */
export function calendarMonthDays(month: Date, weekStartsOn: CalendarWeekStart): Date[] {
  return eachDayOfInterval({
    start: startOfWeek(startOfMonth(month), { weekStartsOn }),
    end: endOfWeek(endOfMonth(month), { weekStartsOn }),
  });
}

/** The days in rows of seven, in order (a shorter last row keeps its days). */
export function calendarWeeks(days: readonly Date[]): Date[][] {
  const weeks: Date[][] = [];
  for (let index = 0; index < days.length; index += 7) {
    weeks.push(days.slice(index, index + 7));
  }
  return weeks;
}

/** Whether a day key is before `min` or after `max` (both "yyyy-MM-dd", inclusive). */
export function isOutsideBounds(key: string, min: string | undefined, max: string | undefined) {
  return (min !== undefined && key < min) || (max !== undefined && key > max);
}

/** The day key moved into `[min, max]`. */
export function clampDateKey(key: string, min: string | undefined, max: string | undefined) {
  if (min !== undefined && key < min) return min;
  if (max !== undefined && key > max) return max;
  return key;
}

/** Whether the month before `month` has a day on or after `min`. */
export function hasPreviousMonth(month: Date, min: string | undefined) {
  return min === undefined || calendarDateKey(endOfMonth(subMonths(month, 1))) >= min;
}

/** Whether the month after `month` has a day on or before `max`. */
export function hasNextMonth(month: Date, max: string | undefined) {
  return max === undefined || calendarDateKey(startOfMonth(addMonths(month, 1))) <= max;
}

/**
 * The day a key press moves the focus to, as in the WAI-ARIA date grid: arrows by a day or a
 * week, Home and End to the week's first and last day, PageUp and PageDown by a month (with
 * Shift by a year). The day stays within `[min, max]`. `null` for any other key.
 */
export function calendarKeyTarget(
  day: Date,
  key: string,
  shiftKey: boolean,
  weekStartsOn: CalendarWeekStart,
  min: string | undefined,
  max: string | undefined,
): string | null {
  let next: Date;
  switch (key) {
    case "ArrowLeft":
      next = addDays(day, -1);
      break;
    case "ArrowRight":
      next = addDays(day, 1);
      break;
    case "ArrowUp":
      next = addDays(day, -7);
      break;
    case "ArrowDown":
      next = addDays(day, 7);
      break;
    case "Home":
      next = startOfWeek(day, { weekStartsOn });
      break;
    case "End":
      next = endOfWeek(day, { weekStartsOn });
      break;
    case "PageUp":
      next = shiftKey ? addYears(day, -1) : addMonths(day, -1);
      break;
    case "PageDown":
      next = shiftKey ? addYears(day, 1) : addMonths(day, 1);
      break;
    default:
      return null;
  }
  return clampDateKey(calendarDateKey(next), min, max);
}

/**
 * The day that takes Tab in the grid: the first candidate (focused day, value, today) that is a
 * selectable day of the shown month, else the month's first selectable day, else its first day.
 */
export function calendarTabStop(
  candidates: readonly (string | null | undefined)[],
  monthKeys: readonly string[],
  min: string | undefined,
  max: string | undefined,
): string | null {
  const selectable = monthKeys.filter((key) => !isOutsideBounds(key, min, max));
  const candidate = candidates.find(
    (key): key is string => typeof key === "string" && selectable.includes(key),
  );
  return candidate ?? selectable[0] ?? monthKeys[0] ?? null;
}

/** "December 2026": the month and year, in `locale` or in English. */
export function calendarMonthLabel(month: Date, locale: string | undefined): string {
  return locale === undefined
    ? format(month, "MMMM yyyy")
    : new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" }).format(month);
}

/** The seven weekday names from `weekStartsOn`, in `locale` or in English. */
export function calendarWeekdays(
  weekStartsOn: CalendarWeekStart,
  locale: string | undefined,
): CalendarWeekday[] {
  const days = Array.from({ length: 7 }, (_, index) =>
    addDays(REFERENCE_SUNDAY, weekStartsOn + index),
  );
  if (locale === undefined) {
    return days.map((day) => ({
      narrow: format(day, "EEEEE"),
      compact: format(day, "EEEEEE"),
      short: format(day, "EEE"),
      long: format(day, "EEEE"),
    }));
  }
  const narrow = new Intl.DateTimeFormat(locale, { weekday: "narrow" });
  const short = new Intl.DateTimeFormat(locale, { weekday: "short" });
  const long = new Intl.DateTimeFormat(locale, { weekday: "long" });
  return days.map((day) => ({
    narrow: narrow.format(day),
    compact: short.format(day),
    short: short.format(day),
    long: long.format(day),
  }));
}

/** The full name of a day ("Wednesday, December 23, 2026"), in `locale` or in English. */
export function calendarDayLabeller(locale: string | undefined): (day: Date) => string {
  if (locale === undefined) return (day) => format(day, "EEEE, MMMM d, yyyy");
  const formatter = new Intl.DateTimeFormat(locale, {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
  return (day) => formatter.format(day);
}
