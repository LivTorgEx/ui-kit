import { signedColorName } from "../chartColors";

/** Height of one horizontal bar row in px: the plot band and the HTML label row (`h-8`). */
export const BAR_CHART_ROW_HEIGHT = 32;

/** Upper bound of one 11 px value-label glyph in px (digits, signs, capitals such as "USDT"). */
const VALUE_LABEL_GLYPH_WIDTH = 7;

/** LabelList's 5 px gap between the bar end and its label, plus 3 px slack. */
const VALUE_LABEL_GAP = 8;

/** Plot width in px the bars keep beside their value labels; a narrower plot drops the labels. */
const MIN_BAR_PLOT_WIDTH = 48;

/** Plot margins in px that keep the bar-end value labels inside the chart. */
export type BarChartValueLabelMargin = { left: number; right: number };

/** "1,234.5": en-US grouping, up to 2 decimals. The default bar value format. */
export function formatBarChartValue(value: number): string {
  return value.toLocaleString("en-US", { maximumFractionDigits: 2 });
}

/** Plot height of a horizontal bar chart: one 32 px band per bar. */
export function barChartRowsHeight(count: number): number {
  return count * BAR_CHART_ROW_HEIGHT;
}

/**
 * Room for the value labels of horizontal bars. A label sits past its bar's end: left of a
 * negative bar, right of a positive one (a zero bar is not drawn and has none). Each side is
 * sized from the longest formatted label that lands there, so the largest bars keep their whole
 * label inside the chart.
 */
export function barChartValueLabelMargin(
  items: readonly { value: number }[],
  formatValue: (value: number) => string,
): BarChartValueLabelMargin {
  let left = 0;
  let right = 0;
  for (const item of items) {
    if (item.value === 0) continue;
    const space = formatValue(item.value).length * VALUE_LABEL_GLYPH_WIDTH + VALUE_LABEL_GAP;
    if (item.value < 0) left = Math.max(left, space);
    else right = Math.max(right, space);
  }
  return { left, right };
}

/**
 * Whether the value labels leave the bars `MIN_BAR_PLOT_WIDTH` px of a plot `plotWidth` px wide.
 * A plot not measured yet (`null`) keeps them.
 */
export function barChartValueLabelsFit(
  margin: BarChartValueLabelMargin,
  plotWidth: number | null,
): boolean {
  return plotWidth === null || plotWidth - margin.left - margin.right >= MIN_BAR_PLOT_WIDTH;
}

/**
 * The bar-end value label on one line: recharts wraps a label at its spaces against a width it
 * measures without the label's font size, so spaces become no-break spaces.
 */
export function barChartValueLabel(value: number, formatValue: (value: number) => string): string {
  return formatValue(value).replace(/\s/g, "\u00A0");
}

/** Signed bars take profit or loss by their sign; accent bars the one accent colour. */
export function barChartColorName(
  tone: "signed" | "accent",
  value: number,
): "profit" | "loss" | "volume" {
  if (tone === "accent") return "volume";
  return signedColorName(value);
}
