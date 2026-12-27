"use client";

import { Fragment } from "react";
import { Text } from "../../components/Text/Text";
import { signedColorName } from "../chartColors";
import {
  chartSwatchVariants,
  chartTooltipRowsVariants,
  chartTooltipVariants,
} from "../chartVariants";
import { seriesColorName, seriesUnit } from "./pnlChartSeries";
import type { PnlChartLabels, PnlChartPoint, PnlChartSeriesKey } from "./pnlChartTypes";

export interface PnlChartTooltipProps {
  active: boolean;
  point: PnlChartPoint | undefined;
  /** The shown series, in toggle order. */
  series: readonly PnlChartSeriesKey[];
  labels: PnlChartLabels;
  /** Adds the bucket's own PnL change. */
  showChange: boolean;
  formatValue: (value: number) => string;
  formatVolume: (value: number) => string;
  formatTime: (time: number) => string;
}

/**
 * The hovered point: its time, then every shown series that has a value there. The PnL swatch
 * takes the colour of the hovered point's own sign.
 */
export function PnlChartTooltip({
  active,
  point,
  series,
  labels,
  showChange,
  formatValue,
  formatVolume,
  formatTime,
}: PnlChartTooltipProps) {
  if (!active || point === undefined) return null;
  const pnlColor = signedColorName(point.pnl);

  return (
    <div className={chartTooltipVariants()}>
      <Text as="p" variant="caption" weight="semibold">
        {formatTime(point.time)}
      </Text>
      <div className={chartTooltipRowsVariants()}>
        {series.map((key) => {
          const value = point[key];
          if (value === undefined) return null;
          return (
            <Fragment key={key}>
              <span
                aria-hidden="true"
                className={chartSwatchVariants({ color: seriesColorName(key, pnlColor) })}
              />
              <Text as="span" variant="caption" tone="muted">
                {labels[key]}
              </Text>
              <Text as="span" variant="caption" align="right">
                {seriesUnit(key) === "volume" ? formatVolume(value) : formatValue(value)}
              </Text>
            </Fragment>
          );
        })}
        {showChange ? (
          <>
            <span aria-hidden="true" />
            <Text as="span" variant="caption" tone="muted">
              {labels.change}
            </Text>
            <Text as="span" variant="caption" align="right">
              {formatValue(point.change)}
            </Text>
          </>
        ) : null}
      </div>
    </div>
  );
}
