export type DateRangePreset =
  | "today"
  | "yesterday"
  | "last_7_days"
  | "last_30_days"
  | "last_90_days"
  | "this_month"
  | "last_month"
  | "custom";

/** A preset the kit resolves from today's date. */
export type DateRangeBuiltInPreset = Exclude<DateRangePreset, "custom">;

/** Calendar dates as "YYYY-MM-DD", both inclusive, in the field's time zone. */
export interface DateRange {
  from: string;
  to: string;
}

/**
 * A range and how it was chosen: a built-in preset, an app preset id (`P`, see
 * `DateRangeCustomPreset`) or `"custom"` for dates typed by the user.
 */
export interface DateRangeValue<P extends string = never> extends DateRange {
  preset: DateRangePreset | P;
}

/** An app-defined preset, for example "Last 12 weeks". The app computes its range. */
export interface DateRangeCustomPreset<P extends string> {
  /** Must differ from the built-in preset names. */
  id: P;
  label: string;
  range: DateRange;
}

/** Inclusive bounds of the custom range inputs. */
export interface DateRangeBounds {
  min?: string;
  max: string;
}

/** Every built-in preset, in list order. */
export const DATE_RANGE_PRESETS: readonly DateRangeBuiltInPreset[] = [
  "today",
  "yesterday",
  "last_7_days",
  "last_30_days",
  "last_90_days",
  "this_month",
  "last_month",
];

/** Presets offered when the field gets no `presets`. */
export const DEFAULT_DATE_RANGE_PRESETS: readonly DateRangeBuiltInPreset[] = [
  "today",
  "last_7_days",
  "last_30_days",
  "last_90_days",
  "this_month",
  "last_month",
];

export const DEFAULT_DATE_RANGE_PRESET_LABELS: Readonly<Record<DateRangePreset, string>> = {
  today: "Today",
  yesterday: "Yesterday",
  last_7_days: "Last 7 days",
  last_30_days: "Last 30 days",
  last_90_days: "Last 90 days",
  this_month: "This month",
  last_month: "Last month",
  custom: "Custom range",
};

interface CalendarDate {
  year: number;
  /** 1 to 12. */
  month: number;
  day: number;
}

const ISO_DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const todayFormats = new Map<string, Intl.DateTimeFormat>();
const dateFormats = new Map<string, Intl.DateTimeFormat>();

function pad(value: number, length: number): string {
  return String(value).padStart(length, "0");
}

function isoFromUtcMs(ms: number): string {
  const date = new Date(ms);
  return `${pad(date.getUTCFullYear(), 4)}-${pad(date.getUTCMonth() + 1, 2)}-${pad(date.getUTCDate(), 2)}`;
}

function utcMs({ year, month, day }: CalendarDate): number {
  const date = new Date(0);
  // `setUTCFullYear` keeps years below 100 as written (Date.UTC would add 1900).
  date.setUTCFullYear(year, month - 1, day);
  return date.getTime();
}

function shiftDays(date: CalendarDate, days: number): string {
  return isoFromUtcMs(utcMs({ ...date, day: date.day + days }));
}

function parseIsoDate(value: string): CalendarDate | null {
  const match = ISO_DATE_PATTERN.exec(value);
  if (match === null) return null;
  const date: CalendarDate = {
    year: Number(match[1]),
    month: Number(match[2]),
    day: Number(match[3]),
  };
  // Rejects dates that do not exist, such as 2026-02-30.
  return isoFromUtcMs(utcMs(date)) === value ? date : null;
}

function todayFormat(timeZone: string): Intl.DateTimeFormat {
  let format = todayFormats.get(timeZone);
  if (format === undefined) {
    format = new Intl.DateTimeFormat("en-US", {
      timeZone,
      year: "numeric",
      month: "numeric",
      day: "numeric",
    });
    todayFormats.set(timeZone, format);
  }
  return format;
}

function dateFormat(locale: string): Intl.DateTimeFormat {
  let format = dateFormats.get(locale);
  if (format === undefined) {
    format = new Intl.DateTimeFormat(locale, {
      timeZone: "UTC",
      year: "numeric",
      month: "short",
      day: "numeric",
    });
    dateFormats.set(locale, format);
  }
  return format;
}

function calendarToday(now: Date, timeZone: string): CalendarDate {
  const parts = todayFormat(timeZone).formatToParts(now);
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((entry) => entry.type === type)?.value);
  return { year: part("year"), month: part("month"), day: part("day") };
}

/** True for an existing calendar date written as "YYYY-MM-DD". */
export function isIsoDate(value: string): boolean {
  return parseIsoDate(value) !== null;
}

/** Today's date ("YYYY-MM-DD") in an IANA time zone. */
export function todayInTimeZone(now: Date, timeZone = "UTC"): string {
  return isoFromUtcMs(utcMs(calendarToday(now, timeZone)));
}

/**
 * The dates of a built-in preset, counted from today in `timeZone`. "Last 7 days" is today and
 * the 6 days before it; "This month" runs from the 1st to today; "Last month" is the whole
 * previous calendar month.
 */
export function resolveDateRangePreset(
  preset: DateRangeBuiltInPreset,
  now: Date,
  timeZone = "UTC",
): DateRange {
  const today = calendarToday(now, timeZone);
  const todayIso = shiftDays(today, 0);
  switch (preset) {
    case "today":
      return { from: todayIso, to: todayIso };
    case "yesterday": {
      const yesterday = shiftDays(today, -1);
      return { from: yesterday, to: yesterday };
    }
    case "last_7_days":
      return { from: shiftDays(today, -6), to: todayIso };
    case "last_30_days":
      return { from: shiftDays(today, -29), to: todayIso };
    case "last_90_days":
      return { from: shiftDays(today, -89), to: todayIso };
    case "this_month":
      return { from: shiftDays({ ...today, day: 1 }, 0), to: todayIso };
    case "last_month":
      return {
        from: shiftDays({ ...today, month: today.month - 1, day: 1 }, 0),
        // Day 0 of this month is the last day of the previous one.
        to: shiftDays({ ...today, day: 0 }, 0),
      };
  }
}

/** One calendar date for display, for example "Dec 11, 2026"; other strings are returned as is. */
export function formatIsoDate(value: string, locale = "en"): string {
  const date = parseIsoDate(value);
  return date === null ? value : dateFormat(locale).format(utcMs(date));
}

/**
 * A range for display, for example "Nov 12 – Dec 11, 2026" or "Dec 1 – 11, 2026"; a one-day
 * range reads "Dec 11, 2026".
 */
export function formatDateRange(range: DateRange, locale = "en"): string {
  const from = parseIsoDate(range.from);
  const to = parseIsoDate(range.to);
  if (from === null || to === null || range.from > range.to) {
    return `${formatIsoDate(range.from, locale)} – ${formatIsoDate(range.to, locale)}`;
  }
  return dateFormat(locale).formatRange(utcMs(from), utcMs(to));
}
