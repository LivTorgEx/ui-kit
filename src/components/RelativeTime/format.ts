const SECOND = 1;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const WEEK = 7 * DAY;
const MONTH = 30 * DAY;
const YEAR = 365 * DAY;

const relativeFormats = new Map<string, Intl.RelativeTimeFormat>();
const absoluteFormats = new Map<string, Intl.DateTimeFormat>();

function relativeFormat(locale: string): Intl.RelativeTimeFormat {
  let format = relativeFormats.get(locale);
  if (format === undefined) {
    format = new Intl.RelativeTimeFormat(locale, { numeric: "auto" });
    relativeFormats.set(locale, format);
  }
  return format;
}

function absoluteFormat(timeZone: string): Intl.DateTimeFormat {
  let format = absoluteFormats.get(timeZone);
  if (format === undefined) {
    format = new Intl.DateTimeFormat("en-US", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hourCycle: "h23",
    });
    absoluteFormats.set(timeZone, format);
  }
  return format;
}

/**
 * Relative text such as "now", "3 minutes ago", "yesterday" or "in 5 hours". Units are
 * truncated (59 minutes stays "59 minutes ago").
 */
export function formatRelativeTime(valueMs: number, nowMs: number, locale: string): string {
  const format = relativeFormat(locale);
  const diffSeconds = (valueMs - nowMs) / 1000;
  const sign = diffSeconds < 0 ? -1 : 1;
  const seconds = Math.abs(diffSeconds);

  if (seconds < MINUTE) return format.format(0, "second");
  if (seconds < HOUR) return format.format(sign * Math.floor(seconds / MINUTE), "minute");
  if (seconds < DAY) return format.format(sign * Math.floor(seconds / HOUR), "hour");
  if (seconds < WEEK) return format.format(sign * Math.floor(seconds / DAY), "day");
  if (seconds < MONTH) return format.format(sign * Math.floor(seconds / WEEK), "week");
  if (seconds < YEAR) return format.format(sign * Math.floor(seconds / MONTH), "month");
  return format.format(sign * Math.floor(seconds / YEAR), "year");
}

/** Absolute time such as "2026-12-11 14:03:22 UTC" in the given IANA time zone. */
export function formatAbsoluteTime(value: Date, timeZone: string): string {
  const parts = absoluteFormat(timeZone).formatToParts(value);
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((entry) => entry.type === type)?.value ?? "";
  return `${part("year")}-${part("month")}-${part("day")} ${part("hour")}:${part("minute")}:${part("second")} ${timeZone}`;
}
