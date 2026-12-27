"use client";

import { Dot } from "recharts";
import { CHART_COLOR } from "../chartColors";

export interface PnlChartActiveDotProps {
  cx: number | undefined;
  cy: number | undefined;
  /** The hovered point's own profit or loss colour. */
  color: "profit" | "loss";
}

/** The PnL line's hover dot, in the colour of the hovered point's sign. */
export function PnlChartActiveDot({ cx, cy, color }: PnlChartActiveDotProps) {
  if (cx === undefined || cy === undefined) return null;
  return (
    <Dot
      cx={cx}
      cy={cy}
      r={4}
      stroke={CHART_COLOR.dotRing}
      strokeWidth={1.5}
      fill={CHART_COLOR[color]}
    />
  );
}
