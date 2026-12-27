"use client";

import { useId } from "react";
import { Line, LineChart, ReferenceLine, ResponsiveContainer } from "recharts";
import { SkeletonBase } from "../../components/Skeleton/SkeletonBase";
import { CHART_COLOR } from "../chartColors";
import { PnlChartSplitGradient } from "./PnlChartSplitGradient";
import { pnlChartLinePaint } from "./pnlChartPoints";
import { PNL_CHART_ZERO_LINE, PNL_CHART_ZERO_LINE_Z_INDEX } from "./pnlChartSeries";
import type { PnlChartPoint } from "./pnlChartTypes";
import { pnlChartVariants } from "./pnlChartVariants";

export interface PnlChartSparklineProps {
  points: readonly PnlChartPoint[];
  loading: boolean;
  ariaLabel?: string;
}

/**
 * The 64 x 32 px PnL line of `PnlChart variant="sparkline"`: no axes, grid, tooltip or toggles;
 * profit above zero and loss below, with a dashed zero line when zero is inside its range.
 * Without `ariaLabel` it is hidden from assistive technology.
 */
export function PnlChartSparkline({ points, loading, ariaLabel }: PnlChartSparklineProps) {
  const strokeGradientId = useId();
  const labelled = ariaLabel !== undefined && ariaLabel !== "";
  const linePaint = pnlChartLinePaint(points);
  const stroke =
    linePaint.kind === "split" ? `url(#${strokeGradientId})` : CHART_COLOR[linePaint.color];
  return (
    <div
      className={pnlChartVariants({ variant: "sparkline" })}
      role={labelled ? "img" : undefined}
      aria-label={labelled ? ariaLabel : undefined}
      aria-hidden={labelled ? undefined : true}
      aria-busy={loading || undefined}
    >
      {loading ? (
        <SkeletonBase className="h-full w-full" />
      ) : points.length > 0 ? (
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={points}
            margin={{ top: 2, right: 0, left: 0, bottom: 2 }}
            accessibilityLayer={false}
          >
            {linePaint.kind === "split" ? (
              <defs>
                <PnlChartSplitGradient id={strokeGradientId} zeroOffset={linePaint.zeroOffset} />
              </defs>
            ) : null}
            {/* The sparkline keeps recharts' own domain: "discard" draws zero only inside it. */}
            <ReferenceLine
              y={0}
              ifOverflow="discard"
              stroke={CHART_COLOR.axis}
              strokeDasharray={PNL_CHART_ZERO_LINE.sparkline.strokeDasharray}
              strokeWidth={PNL_CHART_ZERO_LINE.sparkline.strokeWidth}
              zIndex={PNL_CHART_ZERO_LINE_Z_INDEX}
            />
            <Line
              type="monotone"
              dataKey="pnl"
              stroke={stroke}
              strokeWidth={1.5}
              dot={false}
              activeDot={false}
              isAnimationActive={false}
            />
          </LineChart>
        </ResponsiveContainer>
      ) : null}
    </div>
  );
}
