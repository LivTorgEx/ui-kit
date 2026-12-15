"use client";

import type { ReactNode } from "react";
import { useNow } from "../../hooks/useNow";
import { formatAbsoluteTime, formatRelativeTime } from "./format";

export interface RelativeTimeProps {
  value: Date;
  /** Reference time; when set, the component does not follow the shared clock. */
  now?: Date;
  /** Locale of the relative text. */
  locale?: string;
  /** IANA time zone of the absolute time in the `title`. */
  timeZone?: string;
  /** Re-renders with the shared 30 s clock. */
  live?: boolean;
  /** Rendered instead when `value` is an invalid date. */
  fallback?: ReactNode;
}

/**
 * Relative time ("3 minutes ago", "in 5 hours") in a `<time>` element whose `title` holds the
 * absolute time, for example "2026-12-11 14:03:22 UTC".
 */
export function RelativeTime({
  value,
  now,
  locale = "en",
  timeZone = "UTC",
  live = true,
  fallback = "—",
}: RelativeTimeProps) {
  const clockMs = useNow(live && now === undefined);
  const valueMs = value.getTime();
  if (Number.isNaN(valueMs)) return fallback;

  return (
    <time dateTime={value.toISOString()} title={formatAbsoluteTime(value, timeZone)}>
      {formatRelativeTime(valueMs, now === undefined ? clockMs : now.getTime(), locale)}
    </time>
  );
}
