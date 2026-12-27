"use client";

import { useState } from "react";
import {
  Bar,
  BarChart as RechartsBarChart,
  CartesianGrid,
  Cell,
  LabelList,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { EmptyState } from "../../components/Panel/EmptyState";
import { pointAt } from "../chartActiveIndex";
import { CHART_COLOR } from "../chartColors";
import { BarChartRowLabel } from "./BarChartRowLabel";
import { BarChartTooltip } from "./BarChartTooltip";
import {
  barChartColorName,
  barChartRowsHeight,
  barChartValueLabel,
  barChartValueLabelMargin,
  barChartValueLabelsFit,
  formatBarChartValue,
} from "./barChartFormat";
import type { BarChartProps } from "./barChartTypes";
import {
  barChartLabelColumnVariants,
  barChartPlotVariants,
  barChartVariants,
} from "./barChartVariants";

const AXIS_TICK = { fill: CHART_COLOR.axis, fontSize: 11 };
const NO_VALUE_LABEL_MARGIN = { left: 0, right: 0 };
const CURSOR = { fill: CHART_COLOR.crosshair, fillOpacity: 0.3 };

/**
 * The bar chart. `horizontal`: ranked rows, one 32 px band per bar with its HTML label (and
 * detail badge) beside it; with `selection` the labels are toggle buttons and a bar click
 * toggles too. `vertical`: time or category columns over a value axis. `signed` bars are profit
 * or loss by sign around a zero line; `accent` bars take one colour.
 */
export function BarChart({
  items,
  orientation,
  tone,
  valueLabel,
  formatValue = formatBarChartValue,
  showValueLabels = false,
  height = 200,
  integerValues = false,
  selection,
  ariaLabel,
  emptyMessage,
}: BarChartProps) {
  const [plotWidth, setPlotWidth] = useState<number | null>(null);

  if (items.length === 0) {
    return <EmptyState size="compact" message={emptyMessage} />;
  }

  const fills = items.map((item) => CHART_COLOR[barChartColorName(tone, item.value)]);
  const tooltip = (
    <Tooltip
      cursor={CURSOR}
      content={(props) => {
        const item = pointAt(items, props.activeIndex);
        return (
          <BarChartTooltip
            active={props.active}
            item={item}
            color={item === undefined ? undefined : barChartColorName(tone, item.value)}
            valueLabel={valueLabel}
            formatValue={formatValue}
          />
        );
      }}
    />
  );
  const cells = items.map((item, index) => <Cell key={item.id} fill={fills[index]} />);

  if (orientation === "vertical") {
    return (
      <div className={barChartVariants({ orientation })} role="figure" aria-label={ariaLabel}>
        <ResponsiveContainer width="100%" height={height}>
          <RechartsBarChart
            data={items}
            margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
            barCategoryGap={2}
          >
            <CartesianGrid vertical={false} stroke={CHART_COLOR.grid} />
            <XAxis
              dataKey="label"
              minTickGap={32}
              tick={AXIS_TICK}
              tickLine={false}
              axisLine={{ stroke: CHART_COLOR.grid }}
            />
            <YAxis
              allowDecimals={!integerValues}
              width={32}
              tick={AXIS_TICK}
              tickLine={false}
              axisLine={false}
            />
            {tone === "signed" ? <ReferenceLine y={0} stroke={CHART_COLOR.axis} /> : null}
            {tooltip}
            <Bar dataKey="value" name={valueLabel} radius={[4, 4, 0, 0]} isAnimationActive={false}>
              {cells}
            </Bar>
          </RechartsBarChart>
        </ResponsiveContainer>
      </div>
    );
  }

  const withDetail = items.some((item) => item.detail !== undefined);
  const valueLabelMargin = barChartValueLabelMargin(items, formatValue);
  // A plot too narrow for the bars and their labels drops the labels; the tooltip keeps values.
  const valueLabels = showValueLabels && barChartValueLabelsFit(valueLabelMargin, plotWidth);
  const labelMargin = valueLabels ? valueLabelMargin : NO_VALUE_LABEL_MARGIN;

  return (
    <div className={barChartVariants({ orientation })} role="figure" aria-label={ariaLabel}>
      <div className={barChartLabelColumnVariants({ withDetail })}>
        {items.map((item) => (
          <BarChartRowLabel
            key={item.id}
            item={item}
            onToggle={selection?.onToggle}
            selected={selection?.selectedIds.has(item.id) ?? false}
          />
        ))}
      </div>
      <div className={barChartPlotVariants()}>
        <ResponsiveContainer
          width="100%"
          height={barChartRowsHeight(items.length)}
          onResize={(width) => setPlotWidth(width)}
        >
          <RechartsBarChart
            data={items}
            layout="vertical"
            margin={{ top: 0, right: labelMargin.right, bottom: 0, left: labelMargin.left }}
            barCategoryGap={6}
          >
            <CartesianGrid horizontal={false} stroke={CHART_COLOR.grid} />
            <XAxis type="number" hide />
            <YAxis type="category" dataKey="id" hide />
            {tone === "signed" ? <ReferenceLine x={0} stroke={CHART_COLOR.axis} /> : null}
            {tooltip}
            <Bar
              dataKey="value"
              name={valueLabel}
              radius={4}
              isAnimationActive={false}
              cursor={selection === undefined ? undefined : "pointer"}
              onClick={
                selection === undefined
                  ? undefined
                  : (_bar, index) => {
                      const item = items[index];
                      if (item !== undefined) selection.onToggle(item.id);
                    }
              }
            >
              {cells}
              {valueLabels ? (
                <LabelList
                  dataKey="value"
                  position="right"
                  formatter={(label) =>
                    typeof label === "number" ? barChartValueLabel(label, formatValue) : label
                  }
                  fill={CHART_COLOR.axis}
                  fontSize={11}
                />
              ) : null}
            </Bar>
          </RechartsBarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
