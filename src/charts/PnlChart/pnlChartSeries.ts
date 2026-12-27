import { DefaultZIndexes } from "recharts";
import type { ChartColorName } from "../chartColors";
import type { PnlChartLabels, PnlChartPeriod, PnlChartSeriesKey } from "./pnlChartTypes";

/** Every series in toggle order: the default of `series`. */
export const PNL_CHART_SERIES: readonly PnlChartSeriesKey[] = [
  "pnl",
  "maxPnl",
  "minPnl",
  "fee",
  "fundingFee",
  "volume",
  "volumeTotal",
  "longPnl",
  "shortPnl",
];

/** Offered but hidden until toggled on: the default of `initialHiddenSeries`. */
export const PNL_CHART_INITIAL_HIDDEN: readonly PnlChartSeriesKey[] = [
  "volume",
  "volumeTotal",
  "longPnl",
  "shortPnl",
  "fundingFee",
];

export const PNL_CHART_PERIODS: readonly PnlChartPeriod[] = ["7d", "30d", "90d", "all"];

export const DEFAULT_PNL_CHART_LABELS: PnlChartLabels = {
  pnl: "PnL",
  maxPnl: "Max PnL",
  minPnl: "Min PnL",
  fee: "Fee",
  fundingFee: "Funding fee",
  volume: "Volume",
  volumeTotal: "Volume Accum",
  longPnl: "Long PnL",
  shortPnl: "Short PnL",
  change: "Change",
  period7d: "7D",
  period30d: "30D",
  period90d: "90D",
  periodAll: "All",
  periodEmpty: "No PnL in this period",
  periodGroup: "Chart period",
  seriesGroup: "Chart series",
};

/** The label of a period option. */
export function periodLabel(period: PnlChartPeriod, labels: PnlChartLabels): string {
  switch (period) {
    case "7d":
      return labels.period7d;
    case "30d":
      return labels.period30d;
    case "90d":
      return labels.period90d;
    case "all":
      return labels.periodAll;
  }
}

/** How a line series other than the PnL area is drawn. */
export type PnlChartLineStyle = {
  color: ChartColorName;
  /** `left`: the volume axis; `right`: the PnL axis. */
  axis: "left" | "right";
  strokeWidth: number;
  strokeDasharray?: string;
  /** Format of its values: PnL-like (`formatValue`) or volume (`formatVolume`). */
  unit: "value" | "volume";
};

export const PNL_CHART_LINE_STYLE: Record<Exclude<PnlChartSeriesKey, "pnl">, PnlChartLineStyle> = {
  maxPnl: {
    color: "profitMuted",
    axis: "right",
    strokeWidth: 1.5,
    strokeDasharray: "4 3",
    unit: "value",
  },
  minPnl: {
    color: "lossMuted",
    axis: "right",
    strokeWidth: 1.5,
    strokeDasharray: "4 3",
    unit: "value",
  },
  fee: { color: "loss", axis: "right", strokeWidth: 1.5, unit: "value" },
  fundingFee: { color: "funding", axis: "right", strokeWidth: 1.5, unit: "value" },
  volume: { color: "volume", axis: "left", strokeWidth: 1.75, unit: "volume" },
  volumeTotal: {
    color: "volumeMuted",
    axis: "left",
    strokeWidth: 1.5,
    strokeDasharray: "5 3",
    unit: "volume",
  },
  longPnl: { color: "long", axis: "right", strokeWidth: 1.5, unit: "value" },
  shortPnl: { color: "short", axis: "right", strokeWidth: 1.5, unit: "value" },
};

/** How the dashed zero line is drawn (in the axis colour). */
export type PnlChartZeroLineStyle = { strokeDasharray: string; strokeWidth: number };

/**
 * The zero line of each variant: the full chart's dash is longer than the grid's "4 4"; the
 * sparkline's is short for its 64 x 32 px.
 */
export const PNL_CHART_ZERO_LINE: Record<"full" | "sparkline", PnlChartZeroLineStyle> = {
  full: { strokeDasharray: "6 4", strokeWidth: 1 },
  sparkline: { strokeDasharray: "2 2", strokeWidth: 1 },
};

/**
 * The zero line's layer: above the grid and under the PnL area and lines (recharts draws areas
 * at `DefaultZIndexes.area`), so the PnL line stays on top where it crosses zero.
 */
export const PNL_CHART_ZERO_LINE_Z_INDEX = DefaultZIndexes.area - 1;

/** The colour of a series; the PnL takes the given profit or loss colour. */
export function seriesColorName(
  key: PnlChartSeriesKey,
  pnlColor: "profit" | "loss",
): ChartColorName {
  return key === "pnl" ? pnlColor : PNL_CHART_LINE_STYLE[key].color;
}

/** The value format of a series. */
export function seriesUnit(key: PnlChartSeriesKey): "value" | "volume" {
  return key === "pnl" ? "value" : PNL_CHART_LINE_STYLE[key].unit;
}
