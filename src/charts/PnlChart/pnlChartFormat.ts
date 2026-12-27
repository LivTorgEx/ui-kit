/** Most decimals an axis tick shows. */
const AXIS_MAX_DECIMALS = 6;

/** Signed with 2 decimals: "+1.23", "-0.50". The default PnL and fee format. */
export function formatPnlChartValue(value: number): string {
  return `${value >= 0 ? "+" : ""}${value.toFixed(2)}`;
}

/**
 * Signed with at least 2 decimals and as many more (up to 6) as the tick needs: "+0.135",
 * "-0.045", "+1.00". recharts' nice steps such as 0.045 would read unevenly at 2 decimals. The
 * default axis format.
 */
export function formatPnlChartAxisValue(value: number): string {
  const rounded = Number(value.toFixed(AXIS_MAX_DECIMALS));
  const decimals = String(Math.abs(rounded)).split(".")[1]?.length ?? 0;
  return `${rounded >= 0 ? "+" : ""}${rounded.toFixed(Math.max(2, decimals))}`;
}

/** Whole dollars with grouping: "$1,234". The default volume format. */
export function formatPnlChartVolume(value: number): string {
  return `$${value.toLocaleString("en-US", { maximumFractionDigits: 0 })}`;
}

/**
 * The time format of `formatPnlChartTime`, made once: recharts formats every row's time while it
 * places the x-axis ticks, and building a formatter per call (`toLocaleString` with options)
 * costs about 60 µs, so a chart of a few thousand hourly rows spent half a second on it.
 */
const PNL_CHART_TIME_FORMAT = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

/** "Dec 23, 14:00" in local time, 24 h. The default tick and tooltip time format. */
export function formatPnlChartTime(time: number): string {
  return PNL_CHART_TIME_FORMAT.format(time);
}
