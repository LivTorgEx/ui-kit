import type { Meta, StoryObj } from "@storybook/react-vite";
import { StatusDot, type StatusTone } from "./StatusDot";

const tones: readonly { tone: StatusTone; label: string }[] = [
  { tone: "positive", label: "Online" },
  { tone: "warning", label: "Degraded" },
  { tone: "negative", label: "Offline" },
  { tone: "info", label: "Syncing" },
  { tone: "neutral", label: "Paused" },
];

const meta: Meta<typeof StatusDot> = {
  title: "Components/StatusDot",
  component: StatusDot,
  tags: ["autodocs"],
  argTypes: {
    tone: { control: "select", options: tones.map((entry) => entry.tone) },
    size: { control: "select", options: ["sm", "md"] },
    pulse: { control: "boolean" },
    hideLabel: { control: "boolean" },
  },
};

export default meta;
type Story = StoryObj<typeof StatusDot>;

export const Default: Story = {
  args: { tone: "positive", label: "Online" },
};

export const AllTones: Story = {
  render: (args) => (
    <div className="flex flex-col gap-3">
      {tones.map((entry) => (
        <StatusDot key={entry.tone} {...args} tone={entry.tone} label={entry.label} />
      ))}
    </div>
  ),
};

export const Small: Story = {
  ...AllTones,
  args: { size: "sm" },
};

/** The halo animates only when the user allows motion. */
export const Pulse: Story = {
  args: { tone: "positive", label: "Live", pulse: true },
};

/** The label stays available to screen readers. */
export const HiddenLabel: Story = {
  args: { tone: "negative", label: "Offline", hideLabel: true },
};
