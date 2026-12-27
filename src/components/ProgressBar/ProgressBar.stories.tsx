import type { Meta, StoryObj } from "@storybook/react-vite";
import { ProgressBar } from "./ProgressBar";

/**
 * Horizontal bar with three modes:
 * - progress (default): `role="progressbar"`, named by `ariaLabel`;
 * - segments: shares of a whole, `role="img"` with every segment in its name;
 * - meter (`semantics="meter"`): a measurement within a known range, such as usage of a limit.
 *   It shows `label` and `valueText` above the bar; `valueText` is the `aria-valuetext`.
 */
const meta: Meta<typeof ProgressBar> = {
  title: "Components/ProgressBar",
  component: ProgressBar,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof ProgressBar>;

export const Progress: Story = {
  render: () => (
    <div className="flex max-w-sm flex-col gap-4">
      <ProgressBar ariaLabel="Upload progress" value={64} max={100} />
      <ProgressBar ariaLabel="Upload progress" value={64} max={100} size="md" tone="muted" />
      <ProgressBar ariaLabel="Import progress" value={3} max={8} appearance="background" />
    </div>
  ),
};

export const Segments: Story = {
  render: () => (
    <div className="max-w-sm">
      <ProgressBar
        ariaLabel="Task status"
        appearance="background"
        segments={[
          { label: "Done", value: 14, tone: "positive" },
          { label: "Blocked", value: 3, tone: "negative" },
          { label: "Waiting", value: 5, tone: "warning" },
        ]}
      />
    </div>
  ),
};

/** Trading direction: `positive` (emerald) for long and buy, `loss` (red) for short and sell. */
export const Direction: Story = {
  render: () => (
    <div className="flex max-w-sm flex-col gap-4">
      <ProgressBar
        ariaLabel="Long grid progress: 6 of 10 intervals from the lower bound"
        value={6}
        max={10}
        tone="positive"
        appearance="background"
      />
      <ProgressBar
        ariaLabel="Short grid progress: 4 of 10 intervals from the upper bound"
        value={4}
        max={10}
        tone="loss"
        appearance="background"
        direction="reverse"
      />
      <ProgressBar
        ariaLabel="Order distribution"
        appearance="background"
        segments={[
          { label: "Buy orders", value: 7, tone: "positive" },
          { label: "Sell orders", value: 5, tone: "loss" },
        ]}
      />
    </div>
  ),
};

/** A meter with a visible label and value; the tone shows how close the value is to the limit. */
export const Meter: Story = {
  render: () => (
    <div className="flex max-w-sm flex-col gap-5">
      <ProgressBar
        semantics="meter"
        label="Seats used"
        valueText="2 of 10 seats"
        value={2}
        max={10}
        tone="positive"
      />
      <ProgressBar
        semantics="meter"
        label="Seats used"
        valueText="8 of 10 seats"
        value={8}
        max={10}
        tone="warning"
      />
      <ProgressBar
        semantics="meter"
        label="Storage used"
        valueText="5 of 5 GB, full"
        value={5}
        max={5}
        tone="negative"
        size="md"
      />
    </div>
  ),
};
