import type { Meta, StoryObj } from "@storybook/react-vite";

import { GridPreviewPanel } from "./GridPreviewPanel";

const meta: Meta<typeof GridPreviewPanel> = {
  title: "Blocks/Grid/GridPreviewPanel",
  component: GridPreviewPanel,
  tags: ["autodocs"],
  argTypes: {
    direction: { control: "select", options: ["long", "short"] },
    mode: { control: "select", options: ["comparison", "estimate"] },
  },
};

export default meta;
type Story = StoryObj<typeof GridPreviewPanel>;

export const Comparison: Story = {
  args: {
    direction: "long",
    mode: "comparison",
    rows: [
      { label: "Price range", current: "0.01–0.0108 · 6 levels", after: "0.011–0.0125 · 5 levels" },
      { label: "Order distance", current: "1.2468–1.33%", after: "2.459–2.7273%" },
      { label: "Per order (USDT)", current: "0.154–0.175", after: "0.154–0.175" },
    ],
  },
};

export const Estimate: Story = {
  args: {
    direction: "short",
    mode: "estimate",
    rows: [
      { label: "Price range", after: "0.0105–0.013 · 4 levels" },
      { label: "Per order (USDT)", after: "0.2" },
    ],
  },
};
