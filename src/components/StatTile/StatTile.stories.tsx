import type { Meta, StoryObj } from "@storybook/react-vite";
import { ShoppingCart, Users } from "lucide-react";
import { LinkProvider } from "../../context/LinkContext";
import { PreventDefaultLink } from "../../stories/PreventDefaultLink";
import { StatTile } from "./StatTile";

/**
 * A labelled number. `trend` adds an arrow, the change and screen-reader direction text
 * ("increased", "decreased", "unchanged"); its color follows `sentiment`, which defaults from the
 * direction. `href` makes the tile a link (through `LinkProvider`), `onClick` a button.
 * `loading` keeps the label and shows placeholders. `sparkline` is a slot for a small chart.
 */
const meta: Meta<typeof StatTile> = {
  title: "Components/StatTile",
  component: StatTile,
  tags: ["autodocs"],
  argTypes: {
    variant: { control: "select", options: ["highlight", "neutral", "profit", "loss"] },
    label: { control: "text" },
    value: { control: "text" },
    delta: { control: "text" },
    comparisonLabel: { control: "text" },
    description: { control: "text" },
    loading: { control: "boolean" },
  },
};

export default meta;
type Story = StoryObj<typeof StatTile>;

export const Highlight: Story = {
  args: { variant: "highlight", label: "Total Equity", value: "$12,450.00" },
};
export const Neutral: Story = {
  args: { variant: "neutral", label: "Available", value: "$8,200.00" },
};
export const Profit: Story = {
  args: { variant: "profit", label: "PnL Today", value: "+$340.20", delta: "+2.8%" },
};
export const Loss: Story = {
  args: { variant: "loss", label: "Drawdown", value: "−$90.50", delta: "−0.7%" },
};

export const AllVariants: Story = {
  render: () => (
    <div className="grid grid-cols-2 gap-3 p-6 max-w-md bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800">
      <StatTile variant="highlight" label="Total Equity" value="$12,450.00" />
      <StatTile variant="neutral" label="Available" value="$8,200.00" />
      <StatTile variant="profit" label="PnL Today" value="+$340.20" delta="+2.8%" />
      <StatTile variant="loss" label="Drawdown" value="−$90.50" delta="−0.7%" />
    </div>
  ),
};

/** Trends with a comparison label. "Failed orders" rising is bad, so its sentiment is negative. */
export const WithTrend: Story = {
  render: () => (
    <div className="grid max-w-3xl gap-3 sm:grid-cols-3">
      <StatTile
        label="Visitors"
        value="12,840"
        trend={{ direction: "up", value: "8%" }}
        comparisonLabel="vs previous 30 days"
      />
      <StatTile
        label="Failed orders"
        value="31"
        trend={{ direction: "up", value: "12", sentiment: "negative" }}
        comparisonLabel="vs 19"
      />
      <StatTile
        label="Returns"
        value="4"
        trend={{ direction: "flat", value: "0" }}
        comparisonLabel="vs previous 30 days"
      />
    </div>
  ),
};

/** An icon beside the label and a short definition under the number. */
export const WithIconAndDescription: Story = {
  render: () => (
    <div className="grid max-w-2xl gap-3 sm:grid-cols-2">
      <StatTile
        label="Visitors"
        value="12,840"
        icon={<Users />}
        trend={{ direction: "down", value: "3%" }}
        comparisonLabel="vs previous 30 days"
        description="Distinct visitors in the range"
      />
      <StatTile
        label="Orders"
        value="412"
        icon={<ShoppingCart />}
        description="Orders placed, complete days only"
      />
    </div>
  ),
};

/** `href` renders a link through the `LinkProvider` component; `onClick` renders a button. */
export const Interactive: Story = {
  render: () => (
    <LinkProvider component={PreventDefaultLink}>
      <div className="grid max-w-2xl gap-3 sm:grid-cols-2">
        <StatTile
          href="/orders?status=open"
          label="Open orders"
          value="27"
          trend={{ direction: "up", value: "4" }}
          comparisonLabel="vs yesterday"
        />
        <StatTile onClick={() => undefined} label="Regions" value="6" description="Show all" />
      </div>
    </LinkProvider>
  ),
};

/** Placeholders for the value and trend; the label stays visible. */
export const Loading: Story = {
  render: () => (
    <div className="grid max-w-2xl gap-3 sm:grid-cols-2">
      <StatTile label="Visitors" value="12,840" loading comparisonLabel="vs previous 30 days" />
      <StatTile label="Orders" value="412" loading />
    </div>
  ),
};
