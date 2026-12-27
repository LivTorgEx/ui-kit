"use client";

import { useId, useMemo, useState, type ReactNode } from "react";
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { GroupButton } from "../../components/Field/GroupButton";
import { EmptyState } from "../../components/Panel/EmptyState";
import { SkeletonBase } from "../../components/Skeleton/SkeletonBase";
import { useNow } from "../../hooks/useNow";
import { pointAt } from "../chartActiveIndex";
import { CHART_COLOR, signedColorName } from "../chartColors";
import { chartSkeletonFrameVariants, chartSkeletonVariants } from "../chartVariants";
import { PnlChartActiveDot } from "./PnlChartActiveDot";
import { PnlChartSeriesToggle } from "./PnlChartSeriesToggle";
import { PnlChartSparkline } from "./PnlChartSparkline";
import { PnlChartSplitGradient } from "./PnlChartSplitGradient";
import { PnlChartTooltip } from "./PnlChartTooltip";
import {
  formatPnlChartAxisValue,
  formatPnlChartTime,
  formatPnlChartValue,
  formatPnlChartVolume,
} from "./pnlChartFormat";
import {
  lastPnl,
  offeredSeries,
  pnlChartLinePaint,
  pnlChartPeriodStart,
  pnlChartPoints,
  pnlChartTimeTicks,
  pnlColorAt,
  pnlZeroOffset,
} from "./pnlChartPoints";
import {
  DEFAULT_PNL_CHART_LABELS,
  PNL_CHART_INITIAL_HIDDEN,
  PNL_CHART_LINE_STYLE,
  PNL_CHART_PERIODS,
  PNL_CHART_SERIES,
  PNL_CHART_ZERO_LINE,
  PNL_CHART_ZERO_LINE_Z_INDEX,
  periodLabel,
  seriesColorName,
} from "./pnlChartSeries";
import type {
  PnlChartBucket,
  PnlChartLabels,
  PnlChartPeriod,
  PnlChartSeriesKey,
} from "./pnlChartTypes";
import {
  pnlChartPeriodRowVariants,
  pnlChartToggleRowVariants,
  pnlChartVariants,
} from "./pnlChartVariants";

export interface PnlChartProps {
  /** PnL change buckets in ascending `time` order (API PnL chart rows pass unchanged). */
  rows: readonly PnlChartBucket[];
  /** "full": axes, grid, tooltip, toggles. "sparkline": 64x32 px PnL line only. Default "full". */
  variant?: "full" | "sparkline";
  /** Plot height in px (full). Default 300. */
  height?: number;
  /** The series that may show, in toggle order. Default every series. */
  series?: readonly PnlChartSeriesKey[];
  /** Offered series that start hidden. Default Volume, Volume Accum, Long / Short PnL, Funding. */
  initialHiddenSeries?: readonly PnlChartSeriesKey[];
  /** 7D / 30D / 90D / All as a kit GroupButton above the plot. Default false. */
  periodSelector?: boolean;
  /** Default "all". */
  initialPeriod?: PnlChartPeriod;
  /**
   * Dashed ReferenceLine y=0 on the PnL axis; it extends the axis so zero is always in view.
   * Default true.
   */
  zeroLine?: boolean;
  /** Default true. */
  animate?: boolean;
  /** Adds the bucket's own PnL change to the tooltip (label `labels.change`). Default false. */
  tooltipChange?: boolean;
  /** Kit Skeleton the height of the plot. Default false. */
  loading?: boolean;
  /** Shown when `rows` is empty. Default "No hourly snapshot data yet". */
  emptyMessage?: ReactNode;
  /** PnL and fee values in the tooltip. Default signed 2 dp ("+1.23"). */
  formatValue?: (value: number) => string;
  /**
   * Right-axis ticks. Default formatValue when it is given, else signed with the decimals each
   * tick needs (at least 2).
   */
  formatAxisValue?: (value: number) => string;
  /** Volume tooltip values and left-axis ticks. Default "$1,234". */
  formatVolume?: (value: number) => string;
  /** X-axis ticks. Default "Dec 23, 14:00" (en-US, 24 h). */
  formatTick?: (time: number) => string;
  /** Tooltip heading. Default formatTick. */
  formatTooltipTime?: (time: number) => string;
  /** Series names, "change", period labels, the toggle groups' accessible names. */
  labels?: Partial<PnlChartLabels>;
  /** Default "PnL chart". A sparkline without ariaLabel is aria-hidden. */
  ariaLabel?: string;
}

const AXIS_TICK = { fill: CHART_COLOR.axis, fontSize: 10 };

/**
 * The grid draws no vertical lines, yet recharts' default generator still places (and measures)
 * the x-axis ticks for them on every render.
 */
const NO_VERTICAL_GRID_POINTS = (): number[] => [];

/**
 * The PnL chart: the cumulative PnL of change buckets as an area and line split at zero (profit
 * above, loss below) over a dashed zero line, with optional Max / Min PnL, Fee, Funding fee,
 * Volume, Volume Accum and Long / Short PnL lines that the series toggles show and hide.
 * `variant="sparkline"` is the bare 64 x 32 px PnL line for lists.
 */
export function PnlChart({
  rows,
  variant = "full",
  height = 300,
  series = PNL_CHART_SERIES,
  initialHiddenSeries = PNL_CHART_INITIAL_HIDDEN,
  periodSelector = false,
  initialPeriod = "all",
  zeroLine = true,
  animate = true,
  tooltipChange = false,
  loading = false,
  emptyMessage = "No hourly snapshot data yet",
  formatValue: formatValueProp,
  formatAxisValue = formatValueProp ?? formatPnlChartAxisValue,
  formatVolume = formatPnlChartVolume,
  formatTick = formatPnlChartTime,
  formatTooltipTime = formatTick,
  labels,
  ariaLabel,
}: PnlChartProps) {
  const formatValue = formatValueProp ?? formatPnlChartValue;
  const [period, setPeriod] = useState<PnlChartPeriod>(initialPeriod);
  const [hidden, setHidden] = useState<ReadonlySet<PnlChartSeriesKey>>(
    () => new Set(initialHiddenSeries),
  );
  const now = useNow(periodSelector && period !== "all");
  const gradientId = useId();
  const strokeGradientId = useId();
  const fromTime = pnlChartPeriodStart(period, now);
  const points = useMemo(() => pnlChartPoints(rows, fromTime), [rows, fromTime]);
  const timeTicks = useMemo(() => pnlChartTimeTicks(points), [points]);

  if (variant === "sparkline") {
    return <PnlChartSparkline points={points} loading={loading} ariaLabel={ariaLabel} />;
  }

  if (loading) {
    return (
      <div className={pnlChartVariants({ variant })} aria-busy="true">
        {/* recharts sizes the box, so the skeleton takes exactly the plot's place. */}
        <ResponsiveContainer width="100%" height={height} className={chartSkeletonFrameVariants()}>
          <SkeletonBase className={chartSkeletonVariants()} />
        </ResponsiveContainer>
      </div>
    );
  }

  if (rows.length === 0) {
    return <EmptyState size="compact" message={emptyMessage} />;
  }

  const text: PnlChartLabels = { ...DEFAULT_PNL_CHART_LABELS, ...labels };
  const periodRow = periodSelector ? (
    <div className={pnlChartPeriodRowVariants()}>
      <GroupButton
        options={PNL_CHART_PERIODS.map((value) => ({ value, label: periodLabel(value, text) }))}
        value={period}
        onChange={setPeriod}
        size="xs"
        ariaLabel={text.periodGroup}
      />
    </div>
  ) : null;

  // The picked period holds no bucket: keep the selector so another period can be picked.
  if (points.length === 0) {
    return (
      <div className={pnlChartVariants({ variant })}>
        {periodRow}
        <EmptyState size="compact" message={text.periodEmpty} />
      </div>
    );
  }

  const offered = offeredSeries(points, series);
  const shown = offered.filter((key) => !hidden.has(key));
  const pnlColor = signedColorName(lastPnl(points));
  const linePaint = pnlChartLinePaint(points);
  const pnlStroke =
    linePaint.kind === "split" ? `url(#${strokeGradientId})` : CHART_COLOR[linePaint.color];
  const zeroOffset = `${pnlZeroOffset(points) * 100}%`;
  const hideVolumeAxis = !shown.includes("volume") && !shown.includes("volumeTotal");

  const toggle = (key: PnlChartSeriesKey) =>
    setHidden((current) => {
      const next = new Set(current);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });

  return (
    <div
      className={pnlChartVariants({ variant })}
      role="figure"
      aria-label={ariaLabel ?? "PnL chart"}
    >
      {periodRow}
      <ResponsiveContainer width="100%" height={height}>
        <ComposedChart data={points} margin={{ top: 8, right: 16, left: 0, bottom: 4 }}>
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={CHART_COLOR.profit} stopOpacity={0.28} />
              <stop offset={zeroOffset} stopColor={CHART_COLOR.profit} stopOpacity={0.08} />
              <stop offset={zeroOffset} stopColor={CHART_COLOR.loss} stopOpacity={0.08} />
              <stop offset="100%" stopColor={CHART_COLOR.loss} stopOpacity={0.28} />
            </linearGradient>
            {linePaint.kind === "split" ? (
              <PnlChartSplitGradient id={strokeGradientId} zeroOffset={linePaint.zeroOffset} />
            ) : null}
          </defs>
          {/* recharts 3 reads grid ticks from yAxisId 0 by default; follow the PnL axis. */}
          <CartesianGrid
            yAxisId="right"
            vertical={false}
            verticalCoordinatesGenerator={NO_VERTICAL_GRID_POINTS}
            strokeDasharray="4 4"
            stroke={CHART_COLOR.grid}
          />
          <XAxis
            dataKey="time"
            type="number"
            scale="time"
            domain={["dataMin", "dataMax"]}
            ticks={timeTicks}
            interval="preserveStartEnd"
            tick={AXIS_TICK}
            tickLine={false}
            axisLine={false}
            tickMargin={8}
            tickFormatter={(value: number) => formatTick(value)}
          />
          <YAxis
            yAxisId="right"
            orientation="right"
            width={70}
            tick={AXIS_TICK}
            tickLine={false}
            axisLine={false}
            tickFormatter={(value: number) => formatAxisValue(value)}
          />
          <YAxis
            yAxisId="left"
            orientation="left"
            width={60}
            hide={hideVolumeAxis}
            tick={AXIS_TICK}
            tickLine={false}
            axisLine={false}
            tickFormatter={(value: number) => formatVolume(value)}
          />
          {/*
           * The axis's default domain [0, "auto"] leaves 0 out when every value is negative;
           * extendDomain adds 0 before recharts picks its nice ticks.
           */}
          {zeroLine ? (
            <ReferenceLine
              y={0}
              yAxisId="right"
              ifOverflow="extendDomain"
              stroke={CHART_COLOR.axis}
              strokeDasharray={PNL_CHART_ZERO_LINE.full.strokeDasharray}
              strokeWidth={PNL_CHART_ZERO_LINE.full.strokeWidth}
              zIndex={PNL_CHART_ZERO_LINE_Z_INDEX}
            />
          ) : null}
          <Tooltip
            cursor={{ stroke: CHART_COLOR.crosshair, strokeDasharray: "3 3", strokeWidth: 1 }}
            content={(tooltip) => (
              <PnlChartTooltip
                active={tooltip.active}
                point={pointAt(points, tooltip.activeIndex)}
                series={shown}
                labels={text}
                showChange={tooltipChange}
                formatValue={formatValue}
                formatVolume={formatVolume}
                formatTime={formatTooltipTime}
              />
            )}
          />
          <Area
            yAxisId="right"
            name={text.pnl}
            type="monotone"
            dataKey="pnl"
            baseValue={0}
            stroke={pnlStroke}
            fill={`url(#${gradientId})`}
            strokeWidth={2.5}
            strokeLinecap="round"
            dot={false}
            activeDot={(dot) => (
              <PnlChartActiveDot cx={dot.cx} cy={dot.cy} color={pnlColorAt(points, dot.index)} />
            )}
            hide={!shown.includes("pnl")}
            isAnimationActive={animate}
          />
          {offered.map((key) => {
            if (key === "pnl") return null;
            const style = PNL_CHART_LINE_STYLE[key];
            const stroke = CHART_COLOR[style.color];
            return (
              <Line
                key={key}
                yAxisId={style.axis}
                name={text[key]}
                type="monotone"
                dataKey={key}
                stroke={stroke}
                strokeWidth={style.strokeWidth}
                strokeDasharray={style.strokeDasharray}
                dot={false}
                activeDot={{ r: 3, stroke: CHART_COLOR.dotRing, strokeWidth: 1, fill: stroke }}
                hide={hidden.has(key)}
                isAnimationActive={animate}
              />
            );
          })}
        </ComposedChart>
      </ResponsiveContainer>
      {offered.length >= 2 ? (
        <div className={pnlChartToggleRowVariants()} role="group" aria-label={text.seriesGroup}>
          {offered.map((key) => (
            <PnlChartSeriesToggle
              key={key}
              label={text[key]}
              color={seriesColorName(key, pnlColor)}
              shown={!hidden.has(key)}
              onToggle={() => toggle(key)}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}
