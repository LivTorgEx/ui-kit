import type { ReactNode } from "react";

/** One bar. */
export type BarChartItem = {
  /** Stable key; passed to selection.onToggle. */
  id: string;
  /** Row label (horizontal) or axis tick (vertical). */
  label: string;
  value: number;
  /** Secondary text shown as a kit Badge next to the label (horizontal), e.g. "3 positions". */
  detail?: string;
};

/** Selectable rows of a horizontal bar chart. */
export type BarChartSelection = {
  selectedIds: ReadonlySet<string>;
  onToggle: (id: string) => void;
};

export interface BarChartProps {
  items: readonly BarChartItem[];
  /** horizontal: ranked rows (32 px each); vertical: time/category columns. */
  orientation: "horizontal" | "vertical";
  /** signed: profit/loss colour by sign around a zero line; accent: one colour. */
  tone: "signed" | "accent";
  /** Tooltip name of the value ("PnL 24h", "Events"). */
  valueLabel: string;
  /** Tooltip and value-label format. Default en-US with up to 2 decimals. */
  formatValue?: (value: number) => string;
  /**
   * Formatted value at the bar end (horizontal). Default false. Dropped on a plot too narrow
   * for the bars and their labels; the tooltip keeps the values.
   */
  showValueLabels?: boolean;
  /** Vertical plot height in px. Default 200. */
  height?: number;
  /** Vertical: integer value ticks only. Default false. */
  integerValues?: boolean;
  /** Horizontal: rows become toggle buttons. */
  selection?: BarChartSelection;
  ariaLabel: string;
  /** Shown when `items` is empty. Default the kit EmptyState text. */
  emptyMessage?: ReactNode;
}
