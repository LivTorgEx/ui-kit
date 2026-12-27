/** The chart colour tokens of `style.css` (`--ltx-chart-*`). */
export type ChartColorName =
  | "profit"
  | "loss"
  | "profitMuted"
  | "lossMuted"
  | "long"
  | "short"
  | "funding"
  | "volume"
  | "volumeMuted"
  | "grid"
  | "axis"
  | "crosshair"
  | "dotRing";

/**
 * SVG colours of the charts: the kit's chart tokens with their dark value as the fallback, so a
 * chart keeps its colours in an app that does not load the kit stylesheet. Keep the fallbacks
 * equal to the `.dark` values in `style.css` and to `chartSwatchVariants`.
 */
export const CHART_COLOR: Record<ChartColorName, string> = {
  profit: "var(--ltx-chart-profit, #34d399)",
  loss: "var(--ltx-chart-loss, #f87171)",
  profitMuted: "var(--ltx-chart-profit-muted, #6ee7b7)",
  lossMuted: "var(--ltx-chart-loss-muted, #fca5a5)",
  long: "var(--ltx-chart-long, #047857)",
  short: "var(--ltx-chart-short, #b91c1c)",
  funding: "var(--ltx-chart-funding, #fbbf24)",
  volume: "var(--ltx-chart-volume, #60a5fa)",
  volumeMuted: "var(--ltx-chart-volume-muted, #93c5fd)",
  grid: "var(--ltx-chart-grid, #1f2937)",
  axis: "var(--ltx-chart-axis, #9ca3af)",
  crosshair: "var(--ltx-chart-crosshair, #4b5563)",
  dotRing: "var(--ltx-chart-dot-ring, #f8fafc)",
};

/** Profit for zero and above, loss below zero. */
export function signedColorName(value: number): "profit" | "loss" {
  return value < 0 ? "loss" : "profit";
}
