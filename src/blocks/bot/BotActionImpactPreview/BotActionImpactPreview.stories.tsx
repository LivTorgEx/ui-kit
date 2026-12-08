import type { Meta, StoryObj } from "@storybook/react-vite";

import { BotActionImpactPreview } from "./BotActionImpactPreview";

const meta: Meta<typeof BotActionImpactPreview> = {
  title: "Blocks/Bot/BotActionImpactPreview",
  component: BotActionImpactPreview,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof BotActionImpactPreview>;

const gridBefore = {
  lower_price: 0.01,
  upper_price: 0.0108,
  grid_count: 6,
  order_distance_min_percent: 1.2468,
  order_distance_max_percent: 1.33,
  order_amount_min: 0.13,
  order_amount_max: 0.1404,
};

const gridAfter = {
  lower_price: 0.011,
  upper_price: 0.0125,
  grid_count: 5,
  order_distance_min_percent: 2.459,
  order_distance_max_percent: 2.7273,
  order_amount_min: 0.154,
  order_amount_max: 0.175,
};

export const Default: Story = {
  args: {
    quoteCurrency: "USDT",
    formatPrice: (value: number) => String(value),
    hasActiveGrids: true,
    preview: {
      market_price: 0.011678,
      grid_changes: [
        { direction: "long", current: gridBefore, expected: gridAfter },
        { direction: "short", current: gridBefore, expected: gridAfter },
      ],
      position_changes: [
        { direction: "long", current_amount: 0, expected_amount: 0.490476 },
        { direction: "short", current_amount: 0.910884, expected_amount: 0.326984 },
      ],
      other_changes: [],
      estimate_note:
        "Estimate uses the latest saved bot state, open positions, current market price, and exchange quantity steps.",
    },
  },
};
