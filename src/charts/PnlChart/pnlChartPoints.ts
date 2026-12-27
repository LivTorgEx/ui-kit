import { signedColorName } from "../chartColors";
import { PNL_CHART_SERIES } from "./pnlChartSeries";
import type {
  PnlChartBucket,
  PnlChartLinePaint,
  PnlChartPeriod,
  PnlChartPoint,
  PnlChartSeriesKey,
} from "./pnlChartTypes";

const DAY_MS = 86_400_000;

const PERIOD_DAYS: Record<Exclude<PnlChartPeriod, "all">, number> = {
  "7d": 7,
  "30d": 30,
  "90d": 90,
};

function round4(value: number): number {
  return Number(value.toFixed(4));
}

/** The first bucket time inside `period` at `now` (Unix ms); 0 for `all`. */
export function pnlChartPeriodStart(period: PnlChartPeriod, now: number): number {
  return period === "all" ? 0 : now - PERIOD_DAYS[period] * DAY_MS;
}

/**
 * Sums PnL change buckets into the plotted cumulative points, in the given order. Only buckets
 * with `time >= fromTime` count, and every sum starts at 0 at the first of them. `maxPnl` /
 * `minPnl` are the cumulative PnL at the bucket start plus the bucket's `max_pnl` / `min_pnl`;
 * `volume` is the bucket's own volume and `volumeTotal` its running sum. A field a bucket does
 * not carry adds nothing and leaves its series unset on that point. Values round to 4 decimals.
 */
export function pnlChartPoints(rows: readonly PnlChartBucket[], fromTime = 0): PnlChartPoint[] {
  const points: PnlChartPoint[] = [];
  let pnl = 0;
  let fee = 0;
  let fundingFee = 0;
  let volumeTotal = 0;
  let longPnl = 0;
  let shortPnl = 0;

  for (const row of rows) {
    if (row.time < fromTime) continue;
    const startPnl = pnl;
    pnl += row.pnl;
    const point: PnlChartPoint = { time: row.time, pnl: round4(pnl), change: round4(row.pnl) };
    if (row.min_pnl !== undefined) {
      point.maxPnl = round4(startPnl + row.max_pnl);
      point.minPnl = round4(startPnl + row.min_pnl);
    }
    if (row.fee !== undefined) {
      fee += row.fee;
      point.fee = round4(fee);
    }
    if (row.funding_fee !== undefined) {
      fundingFee += row.funding_fee;
      point.fundingFee = round4(fundingFee);
    }
    if (row.volume !== undefined) {
      volumeTotal += row.volume;
      point.volume = round4(row.volume);
      point.volumeTotal = round4(volumeTotal);
    }
    if (row.long_pnl !== undefined) {
      longPnl += row.long_pnl;
      point.longPnl = round4(longPnl);
    }
    if (row.short_pnl !== undefined) {
      shortPnl += row.short_pnl;
      point.shortPnl = round4(shortPnl);
    }
    points.push(point);
  }

  return points;
}

function hasValue(points: readonly PnlChartPoint[], key: PnlChartSeriesKey): boolean {
  return points.some((point) => point[key] !== undefined);
}

function hasNonZero(points: readonly PnlChartPoint[], key: PnlChartSeriesKey): boolean {
  return points.some((point) => {
    const value = point[key];
    return value !== undefined && value !== 0;
  });
}

function isOffered(points: readonly PnlChartPoint[], key: PnlChartSeriesKey): boolean {
  switch (key) {
    case "pnl":
      return true;
    case "maxPnl":
    case "minPnl":
    case "fee":
    case "volume":
    case "volumeTotal":
      return hasValue(points, key);
    case "fundingFee":
    case "longPnl":
    case "shortPnl":
      return hasNonZero(points, key);
  }
}

/**
 * The series of `series` (in its order) that the points carry: PnL always; Max / Min PnL, Fee,
 * Volume and Volume Accum when some point has them; Funding fee, Long PnL and Short PnL when
 * some cumulative value is non-zero. Pass the points of the shown window.
 */
export function offeredSeries(
  points: readonly PnlChartPoint[],
  series: readonly PnlChartSeriesKey[] = PNL_CHART_SERIES,
): PnlChartSeriesKey[] {
  return series.filter((key) => isOffered(points, key));
}

/** The last cumulative PnL; 0 without points. */
export function lastPnl(points: readonly PnlChartPoint[]): number {
  return points.length > 0 ? points[points.length - 1].pnl : 0;
}

/**
 * How to stroke the PnL line so that it is profit above zero and loss below. A line that stays
 * at or above zero (also a flat or one-point line, and no points) is solid profit; one that
 * stays at or below zero and goes under it is solid loss. A line that crosses zero gets the
 * split at `max / (max - min)`: its stroke path spans its own lowest to highest value (the
 * monotone curve does not overshoot the points), which is the box an `objectBoundingBox`
 * gradient covers. A flat line never gets the gradient: a box without height paints nothing.
 */
export function pnlChartLinePaint(points: readonly PnlChartPoint[]): PnlChartLinePaint {
  if (points.length === 0) return { kind: "solid", color: "profit" };
  let min = points[0].pnl;
  let max = min;
  for (const point of points) {
    if (point.pnl < min) min = point.pnl;
    if (point.pnl > max) max = point.pnl;
  }
  if (min >= 0) return { kind: "solid", color: "profit" };
  if (max <= 0) return { kind: "solid", color: "loss" };
  return { kind: "split", zeroOffset: max / (max - min) };
}

/** Profit or loss by the sign of the PnL at data `index`; profit when there is no point there. */
export function pnlColorAt(points: readonly PnlChartPoint[], index: number): "profit" | "loss" {
  const inRange = Number.isInteger(index) && index >= 0 && index < points.length;
  return inRange ? signedColorName(points[index].pnl) : "profit";
}

/**
 * Where the PnL area's fill turns from profit to loss: the share of the area's height (from
 * 0 at its top to 1 at its bottom) that lies above zero. The area spans zero to its extremes.
 */
export function pnlZeroOffset(points: readonly PnlChartPoint[]): number {
  let min = 0;
  let max = 0;
  for (const point of points) {
    if (point.pnl < min) min = point.pnl;
    if (point.pnl > max) max = point.pnl;
  }
  const range = max - min;
  return range === 0 ? 0.5 : max / range;
}

/**
 * At most this many point times are offered to recharts as x-axis tick candidates; it measures
 * each candidate's label in the DOM to pick the labels that fit.
 */
export const PNL_CHART_MAX_TIME_TICKS = 200;

/**
 * The x-axis tick candidates: undefined (every point's time, recharts' own) up to
 * `PNL_CHART_MAX_TIME_TICKS` points; above it every n-th point's time from the first, plus the
 * last point's time, so a long chart's labels still sit on bucket times from its start to its end.
 */
export function pnlChartTimeTicks(points: readonly PnlChartPoint[]): number[] | undefined {
  if (points.length <= PNL_CHART_MAX_TIME_TICKS) return undefined;
  const step = Math.ceil((points.length - 1) / (PNL_CHART_MAX_TIME_TICKS - 1));
  const ticks: number[] = [];
  for (let index = 0; index < points.length - 1; index += step) ticks.push(points[index].time);
  ticks.push(points[points.length - 1].time);
  return ticks;
}
