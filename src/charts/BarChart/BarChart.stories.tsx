import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { BarChart } from "./BarChart";
import type { BarChartItem } from "./barChartTypes";

/**
 * The one bar chart of the platform (recharts). `horizontal` ranks rows (one 32 px band per bar,
 * the label and an optional detail badge beside it, toggle buttons with `selection`);
 * `vertical` draws time or category columns. `signed` bars are profit or loss by sign around a
 * zero line; `accent` bars take one colour. All data here is sample data.
 */
const meta: Meta<typeof BarChart> = {
  title: "Charts/BarChart",
  component: BarChart,
  tags: ["autodocs"],
  decorators: [
    (Story) => (
      <div className="w-full max-w-3xl">
        <Story />
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof BarChart>;

function formatSignedUsd(value: number): string {
  const sign = value > 0 ? "+" : value < 0 ? "−" : "";
  return `${sign}${Math.abs(value).toLocaleString("en-US", { maximumFractionDigits: 2 })}$`;
}

function formatSignedUsdt(value: number): string {
  return `${value > 0 ? "+" : ""}${value.toFixed(2)} USDT`;
}

const followings: BarChartItem[] = [
  { id: "11", label: "Momentum BTC", value: 48.2 },
  { id: "12", label: "Grid ETH", value: 21.75 },
  { id: "13", label: "Breakout SOL", value: 6.4 },
  { id: "14", label: "Mean revert XRP", value: -3.1 },
  { id: "15", label: "Funding carry", value: -17.9 },
];

const markets: BarChartItem[] = [
  { id: "venue-a#btc-usdt#swap", label: "BTC-USDT", value: 132.4, detail: "18 positions" },
  { id: "venue-a#eth-usdt#swap", label: "ETH-USDT", value: 54.1, detail: "9 positions" },
  { id: "venue-a#sol-usdt#swap", label: "SOL-USDT", value: -12.85, detail: "4 positions" },
  { id: "venue-a#doge-usdt#swap", label: "DOGE-USDT", value: -40.2, detail: "1 position" },
];

const HOUR_MS = 3_600_000;
const END_HOUR = Math.floor(Date.now() / HOUR_MS) * HOUR_MS;
const SIGNAL_COUNTS = [3, 1, 0, 4, 6, 2, 0, 0, 1, 5, 7, 3, 2, 2, 8, 4, 1, 0, 3, 5, 2, 1, 6, 4];

const signalHours: BarChartItem[] = SIGNAL_COUNTS.map((count, index) => {
  const time = END_HOUR - (SIGNAL_COUNTS.length - 1 - index) * HOUR_MS;
  return {
    id: String(time),
    label: new Date(time).toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    }),
    value: count,
  };
});

/** Followings ranked by PnL: profit bars grow right, loss bars left, values at the bar ends. */
export const RankedSigned: Story = {
  args: {
    items: followings,
    orientation: "horizontal",
    tone: "signed",
    valueLabel: "PnL 24h",
    formatValue: formatSignedUsd,
    showValueLabels: true,
    ariaLabel: "PnL by following, last 24 hours",
  },
};

/** Top markets: the rows are toggle buttons with a detail badge; a bar click toggles too. */
export const RankedSelectable: Story = {
  args: {
    items: markets,
    orientation: "horizontal",
    tone: "signed",
    valueLabel: "PnL",
    ariaLabel: "PnL by market",
  },
  render: function RankedSelectableStory(args) {
    const [selected, setSelected] = useState<ReadonlySet<string>>(
      () => new Set(["venue-a#eth-usdt#swap"]),
    );
    const toggle = (id: string) =>
      setSelected((current) => {
        const next = new Set(current);
        if (next.has(id)) next.delete(id);
        else next.add(id);
        return next;
      });
    return (
      <BarChart
        {...args}
        formatValue={formatSignedUsdt}
        showValueLabels
        selection={{ selectedIds: selected, onToggle: toggle }}
      />
    );
  },
};

/** Signal events per hour: accent columns with whole-number ticks. */
export const HourlyCounts: Story = {
  args: {
    items: signalHours,
    orientation: "vertical",
    tone: "accent",
    valueLabel: "Events",
    height: 200,
    integerValues: true,
    ariaLabel: "Signal events per hour",
  },
};

/** No items. */
export const Empty: Story = {
  args: {
    items: [],
    orientation: "horizontal",
    tone: "signed",
    valueLabel: "PnL",
    ariaLabel: "PnL by market",
    emptyMessage: "No market activity this month.",
  },
};
