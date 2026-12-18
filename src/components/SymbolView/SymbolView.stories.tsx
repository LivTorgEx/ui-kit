import type { Meta, StoryObj } from "@storybook/react-vite";

import { SymbolView } from "./SymbolView";

const meta: Meta<typeof SymbolView> = {
  title: "Components/SymbolView",
  component: SymbolView,
  tags: ["autodocs"],
  argTypes: {
    symbolKey: { control: "text" },
    selected: { control: "boolean" },
    size: { control: "select", options: ["sm", "md"] },
  },
};

export default meta;
type Story = StoryObj<typeof SymbolView>;

export const Default: Story = {
  args: {
    symbolKey: "okx#btc-usdt#swap",
  },
};

export const Selected: Story = {
  args: {
    symbolKey: "okx#act-usdt#swap",
    selected: true,
  },
};

export const Sizes: Story = {
  render: () => (
    <div className="flex max-w-xl flex-col gap-3 bg-gray-950 p-6">
      <SymbolView symbolKey="okx#btc-usdt#swap" size="sm" />
      <SymbolView symbolKey="okx#act-usdt#swap" selected />
    </div>
  ),
};
