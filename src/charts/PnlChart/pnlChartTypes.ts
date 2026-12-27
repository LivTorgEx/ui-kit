/** Lowest / highest PnL during the bucket, relative to the PnL at its start: both or neither. */
export type PnlChartBucketRange =
  | { min_pnl: number; max_pnl: number }
  | { min_pnl?: never; max_pnl?: never };

/**
 * One time bucket of a PnL series: what changed during the bucket. Pass rows in ascending
 * `time` order; the chart sums them into the cumulative curves. The field names are the
 * platform's PnL chart row (`/reports/pnl-chart/*`, `stream_schema` `PnlChartRow` as changes),
 * so API rows are passed unchanged; cumulative sources are converted in the app.
 */
export type PnlChartBucket = {
  /** Bucket start, Unix milliseconds. */
  time: number;
  /** PnL change during the bucket. */
  pnl: number;
  /** Fee paid during the bucket. */
  fee?: number;
  /** Funding fee during the bucket. */
  funding_fee?: number;
  /** Traded notional during the bucket. */
  volume?: number;
  /** PnL change of long positions during the bucket. */
  long_pnl?: number;
  /** PnL change of short positions during the bucket. */
  short_pnl?: number;
} & PnlChartBucketRange;

/** A series of the PnL chart, in the default toggle order. */
export type PnlChartSeriesKey =
  | "pnl"
  | "maxPnl"
  | "minPnl"
  | "fee"
  | "fundingFee"
  | "volume"
  | "volumeTotal"
  | "longPnl"
  | "shortPnl";

/**
 * One plotted point: the sums from the first bucket in the window up to and including this one.
 * A series is set only when its bucket carries the source field; nothing is filled in.
 */
export type PnlChartPoint = {
  /** Bucket start, Unix milliseconds. */
  time: number;
  /** Cumulative PnL. */
  pnl: number;
  /** The bucket's own PnL change. */
  change: number;
  /** Cumulative PnL at the bucket start plus the bucket's `max_pnl`. */
  maxPnl?: number;
  /** Cumulative PnL at the bucket start plus the bucket's `min_pnl`. */
  minPnl?: number;
  /** Cumulative fee. */
  fee?: number;
  /** Cumulative funding fee. */
  fundingFee?: number;
  /** The bucket's own volume. */
  volume?: number;
  /** Cumulative volume. */
  volumeTotal?: number;
  /** Cumulative long PnL. */
  longPnl?: number;
  /** Cumulative short PnL. */
  shortPnl?: number;
};

/**
 * How the PnL line is stroked: one colour when it stays on one side of zero, or a gradient that
 * turns from profit to loss at `zeroOffset`, the share of the line's height (0 at its highest
 * point, 1 at its lowest) that lies above zero.
 */
export type PnlChartLinePaint =
  | { kind: "solid"; color: "profit" | "loss" }
  | { kind: "split"; zeroOffset: number };

/** The window of the period selector; `all` shows every bucket. */
export type PnlChartPeriod = "7d" | "30d" | "90d" | "all";

/** Texts of the PnL chart. English defaults; `labels` overrides each of them. */
export type PnlChartLabels = Record<PnlChartSeriesKey, string> & {
  /** Tooltip row of the bucket's own PnL change (`tooltipChange`). */
  change: string;
  period7d: string;
  period30d: string;
  period90d: string;
  periodAll: string;
  /** Shown instead of the plot when the picked period holds no bucket. */
  periodEmpty: string;
  /** Accessible name of the period selector. */
  periodGroup: string;
  /** Accessible name of the series toggle row. */
  seriesGroup: string;
};
