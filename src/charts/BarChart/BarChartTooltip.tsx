"use client";

import { Text } from "../../components/Text/Text";
import type { ChartColorName } from "../chartColors";
import {
  chartSwatchVariants,
  chartTooltipRowsVariants,
  chartTooltipVariants,
} from "../chartVariants";
import type { BarChartItem } from "./barChartTypes";

export interface BarChartTooltipProps {
  active: boolean;
  item: BarChartItem | undefined;
  color: ChartColorName | undefined;
  valueLabel: string;
  formatValue: (value: number) => string;
}

/** The hovered bar: its label and detail, then the named value. */
export function BarChartTooltip({
  active,
  item,
  color,
  valueLabel,
  formatValue,
}: BarChartTooltipProps) {
  if (!active || item === undefined || color === undefined) return null;

  return (
    <div className={chartTooltipVariants()}>
      <Text as="p" variant="caption" weight="semibold">
        {item.label}
      </Text>
      {item.detail !== undefined ? (
        <Text as="p" variant="caption" tone="muted">
          {item.detail}
        </Text>
      ) : null}
      <div className={chartTooltipRowsVariants()}>
        <span aria-hidden="true" className={chartSwatchVariants({ color })} />
        <Text as="span" variant="caption" tone="muted">
          {valueLabel}
        </Text>
        <Text as="span" variant="caption" align="right">
          {formatValue(item.value)}
        </Text>
      </div>
    </div>
  );
}
