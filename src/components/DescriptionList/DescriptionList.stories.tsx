import type { Meta, StoryObj } from "@storybook/react-vite";
import { Badge } from "../Badge/Badge";
import { DescriptionList, type DescriptionListItem } from "./DescriptionList";

const items: readonly DescriptionListItem[] = [
  { id: "region", term: "Region", description: "Region A" },
  { id: "status", term: "Status", description: <Badge variant="success">Open</Badge> },
  { id: "visitors", term: "Visitors", description: "12,840", hint: "Last 30 days" },
  { id: "orders", term: "Orders", description: "412" },
  { id: "created", term: "Created", description: "2026-11-02 09:14 UTC" },
  { id: "owner", term: "Owner", description: "Store team" },
  {
    id: "notes",
    term: "Notes",
    description: "Weekend traffic doubles; plan stock for Saturday deliveries.",
    span: "full",
  },
];

const meta: Meta<typeof DescriptionList> = {
  title: "Components/DescriptionList",
  component: DescriptionList,
  tags: ["autodocs"],
  argTypes: {
    layout: { control: "select", options: ["stacked", "inline"] },
    columns: { control: "select", options: [1, 2, 3, 4] },
    density: { control: "select", options: ["default", "compact"] },
  },
};

export default meta;
type Story = StoryObj<typeof DescriptionList>;

export const Default: Story = {
  args: { items, columns: 2 },
};

export const ThreeColumns: Story = {
  args: { items, columns: 3 },
};

export const Inline: Story = {
  args: { items, layout: "inline" },
};

export const Compact: Story = {
  args: { items, layout: "inline", density: "compact", columns: 2 },
};

export const Spans: Story = {
  args: {
    columns: 4,
    items: [
      { id: "a", term: "Visitors", description: "12,840" },
      { id: "b", term: "Orders", description: "412" },
      { id: "c", term: "Region", description: "Region A and Region B", span: 2 },
      { id: "d", term: "Summary", description: "Spans every column.", span: "full" },
    ],
  },
};
