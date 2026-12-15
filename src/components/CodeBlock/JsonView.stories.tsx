import type { Meta, StoryObj } from "@storybook/react-vite";
import type { JsonValue } from "./json";
import { JsonView } from "./JsonView";

const order: JsonValue = {
  id: 1042,
  region: "Region A",
  paid: true,
  coupon: null,
  items: [
    { sku: "A-100", quantity: 2, price: 12.5 },
    { sku: "B-220", quantity: 1, price: 49 },
  ],
  shipping: { method: "standard", days: 3 },
};

const visitors: JsonValue = Array.from({ length: 20 }, (_, index) => ({
  day: `2026-12-${String(index + 1).padStart(2, "0")}`,
  visitors: 1000 + index * 37,
}));

const meta: Meta<typeof JsonView> = {
  title: "Components/JsonView",
  component: JsonView,
  tags: ["autodocs"],
  argTypes: {
    indent: { control: { type: "number", min: 0, max: 8 } },
    maxLines: { control: { type: "number", min: 0 } },
  },
};

export default meta;
type Story = StoryObj<typeof JsonView>;

export const Default: Story = {
  args: { value: order, label: "Order 1042" },
};

/** Long JSON is collapsed to `maxLines` (24 by default). */
export const LongArray: Story = {
  args: { value: visitors, label: "Daily visitors" },
};

export const FourSpaceIndent: Story = {
  args: { value: order, label: "Order 1042", indent: 4, maxLines: 0 },
};

export const Primitive: Story = {
  args: { value: "Region A", label: "Region" },
};
