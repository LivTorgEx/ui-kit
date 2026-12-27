import type { Meta, StoryObj } from "@storybook/react-vite";
import { Text } from "../../components/Text/Text";
import { PnlChart } from "./PnlChart";
import { storyFlatRows, storyPnlOnlyRows, storyRows, storyWaveRows } from "./pnlChartStoryRows";

/**
 * The one PnL chart of the platform (recharts). `rows` are PnL change buckets in time order, with
 * the API's field names; the chart sums them into the cumulative PnL area and line (profit above
 * the dashed zero line, loss below) and the optional Max / Min PnL, Fee, Funding fee, Volume,
 * Volume Accum and Long / Short PnL lines. A series is offered only when the rows carry it; the
 * toggles show and hide the offered ones. All data here is generated sample data.
 */
const meta: Meta<typeof PnlChart> = {
  title: "Charts/PnlChart",
  component: PnlChart,
  tags: ["autodocs"],
  decorators: [
    (Story) => (
      <div className="w-full max-w-4xl">
        <Story />
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof PnlChart>;

function formatDay(time: number): string {
  return new Date(time).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function formatHour(time: number): string {
  return new Date(time).toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });
}

function formatCompact(value: number): string {
  return new Intl.NumberFormat("en-US", {
    notation: Math.abs(value) >= 10_000 ? "compact" : "standard",
    maximumFractionDigits: 2,
  }).format(value);
}

function formatSignedCompact(value: number): string {
  const sign = value > 0 ? "+" : value < 0 ? "−" : "";
  return `${sign}${formatCompact(Math.abs(value))}$`;
}

/** 30 days of hourly changes with the period selector; the toggles show the other series. */
export const HourlyChanges: Story = {
  args: {
    rows: storyRows({ count: 30 * 24, seed: 7, drift: 0.05, spread: 0.6 }),
    height: 300,
    periodSelector: true,
    initialPeriod: "7d",
  },
};

/** The last cumulative PnL is below zero, so the PnL toggle takes the loss colour. */
export const EndsInLoss: Story = {
  args: {
    rows: storyRows({ count: 14 * 24, seed: 11, drift: -0.06, spread: 0.5 }),
  },
};

/** The curve falls below zero and recovers: the line and the fill turn at the zero line. */
export const CrossesZero: Story = {
  args: {
    rows: storyRows({ count: 21 * 24, seed: 23, drift: -0.35, driftEnd: 0.45, spread: 0.5 }),
  },
};

/** The PnL swings around zero: every crossing switches the line between profit and loss. */
export const CrossesZeroOften: Story = {
  args: {
    rows: storyWaveRows({ count: 14 * 24, seed: 13, amplitude: 6, cycles: 3, spread: 0.15 }),
    series: ["pnl"],
    periodSelector: true,
  },
};

/** Every value is below zero: a loss line, with zero kept in view at the top of the axis. */
export const AllNegative: Story = {
  args: {
    rows: storyPnlOnlyRows({ count: 10 * 24, seed: 19, drift: -0.3, spread: 0.25 }),
    series: ["pnl"],
  },
};

/** No PnL change at all: a solid profit line on the zero line. */
export const FlatZero: Story = {
  args: {
    rows: storyFlatRows(48),
    series: ["pnl"],
    height: 200,
  },
};

/** Funding, long and short PnL are non-zero, so their toggles appear (hidden at first). */
export const FundingAndSides: Story = {
  args: {
    rows: storyRows({
      count: 10 * 24,
      seed: 5,
      drift: 0.08,
      spread: 0.5,
      withFunding: true,
      withSides: true,
    }),
  },
};

/** One bucket per closed position, as in a backtest's positions view. */
export const SparsePositions: Story = {
  args: {
    rows: storyRows({ count: 40, seed: 31, drift: 0.9, spread: 4, stepHours: 9 }),
    height: 400,
  },
};

/** Only the PnL with day ticks, as on a leader page. */
export const PnlOnly: Story = {
  args: {
    rows: storyPnlOnlyRows({ count: 36, seed: 3, drift: 4, spread: 12, stepHours: 24 }),
    series: ["pnl"],
    height: 220,
    formatTick: formatDay,
    formatValue: (value) => `${value >= 0 ? "+" : ""}$${value.toFixed(2)}`,
    formatAxisValue: (value) => `$${value >= 0 ? "+" : ""}${value.toFixed(0)}`,
  },
};

/** The last 24 hours: no animation, the hour's own change in the tooltip. */
export const Dashboard24h: Story = {
  args: {
    rows: storyPnlOnlyRows({ count: 24, seed: 17, drift: 0.4, spread: 3 }),
    series: ["pnl"],
    height: 240,
    animate: false,
    tooltipChange: true,
    formatValue: formatSignedCompact,
    formatAxisValue: (value) => `${formatCompact(value)}$`,
    formatTick: formatHour,
    labels: { pnl: "Cumulative PnL", change: "PnL this hour" },
  },
};

const sparklineRows = [
  { name: "Momentum", rows: storyPnlOnlyRows({ count: 24, seed: 41, drift: 0.3, spread: 1 }) },
  { name: "Mean revert", rows: storyPnlOnlyRows({ count: 24, seed: 43, drift: -0.2, spread: 1 }) },
  { name: "Grid", rows: storyPnlOnlyRows({ count: 24, seed: 47, drift: 0.05, spread: 1.5 }) },
  {
    name: "Swing",
    rows: storyWaveRows({ count: 24, seed: 53, amplitude: 3, cycles: 2, spread: 0.1 }),
  },
  { name: "Idle", rows: storyFlatRows(24) },
];

/**
 * The 64 x 32 px PnL line for lists: profit above zero, loss below, a dashed zero line when zero
 * is inside its range; no axes or tooltip.
 */
export const Sparkline: Story = {
  args: { rows: sparklineRows[0].rows, variant: "sparkline" },
  render: () => (
    <div className="flex max-w-xs flex-col gap-3">
      {sparklineRows.map(({ name, rows }) => (
        <div key={name} className="flex items-center justify-between gap-4">
          <Text as="span" variant="body-sm">
            {name}
          </Text>
          <PnlChart variant="sparkline" rows={rows} ariaLabel={`${name}, PnL last 24 hours`} />
        </div>
      ))}
    </div>
  ),
};

/** No rows yet. */
export const Empty: Story = {
  args: { rows: [] },
};

/** Waiting for data: a skeleton at the plot height. */
export const Loading: Story = {
  args: { rows: [], loading: true, height: 280 },
};
