"use client";

import { CHART_COLOR } from "../chartColors";

export interface PnlChartSplitGradientProps {
  id: string;
  /** Share of the shape's height above zero, from `pnlChartLinePaint`. */
  zeroOffset: number;
}

/**
 * The PnL line's stroke when it crosses zero: profit above `zeroOffset`, loss below, with a hard
 * edge. Top to bottom over the shape's bounding box. Render it inside the chart's `<defs>`.
 */
export function PnlChartSplitGradient({ id, zeroOffset }: PnlChartSplitGradientProps) {
  const offset = `${zeroOffset * 100}%`;
  return (
    <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
      <stop offset={offset} stopColor={CHART_COLOR.profit} />
      <stop offset={offset} stopColor={CHART_COLOR.loss} />
    </linearGradient>
  );
}
