import type { Meta, StoryObj } from "@storybook/react-vite";
import { CopyButton } from "./CopyButton";

const sampleId = "3f2b8c1e-5d47-4a9b-b0c6-2e7f19d49a1c";

const meta: Meta<typeof CopyButton> = {
  title: "Components/CopyButton",
  component: CopyButton,
  tags: ["autodocs"],
  argTypes: {
    size: { control: "select", options: ["xs", "sm"] },
    truncate: { control: "select", options: [undefined, "end", "middle"] },
    showValue: { control: "boolean" },
  },
};

export default meta;
type Story = StoryObj<typeof CopyButton>;

export const IconOnly: Story = {
  args: { value: sampleId, label: "Copy order id" },
};

export const ShowValue: Story = {
  args: { value: "REGION-A-2026", showValue: true },
};

/** Keeps the start and end of long identifiers; the full value is in the tooltip. */
export const MiddleTruncate: Story = {
  args: { value: sampleId, showValue: true, truncate: "middle", label: "Copy order id" },
};

export const EndTruncate: Story = {
  args: { value: sampleId, showValue: true, truncate: "end" },
  decorators: [
    (Story) => (
      <div className="w-40">
        <Story />
      </div>
    ),
  ],
};

export const Small: Story = {
  args: { value: sampleId, size: "sm", showValue: true, truncate: "middle" },
};
