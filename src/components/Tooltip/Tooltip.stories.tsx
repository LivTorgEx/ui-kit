import type { Meta, StoryObj } from "@storybook/react-vite";
import { Info, Settings } from "lucide-react";
import { useState } from "react";
import { Button } from "../Button/Button";
import { Text } from "../Text/Text";
import { Tooltip, type TooltipSide } from "./Tooltip";

const meta: Meta<typeof Tooltip> = {
  title: "Components/Tooltip",
  component: Tooltip,
  tags: ["autodocs"],
  argTypes: {
    side: { control: "select", options: ["top", "right", "bottom", "left"] },
    align: { control: "select", options: ["start", "center", "end"] },
    delayMs: { control: { type: "number", min: 0, step: 50 } },
    disabled: { control: "boolean" },
  },
  decorators: [
    (Story) => (
      <div className="flex min-h-40 items-center justify-center">
        <Story />
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof Tooltip>;

const sides: readonly TooltipSide[] = ["top", "right", "bottom", "left"];

export const Default: Story = {
  args: {
    content: "Visitors counted once per day",
    children: (
      <Button variant="secondary" size="sm">
        Visitors
      </Button>
    ),
  },
};

export const IconButton: Story = {
  args: {
    content: "Preferences for this workspace",
    side: "right",
    children: (
      <Button variant="icon-ghost" size="sm" aria-label="Settings">
        <Settings aria-hidden="true" className="h-4 w-4" />
      </Button>
    ),
  },
};

/** Press Tab to focus each trigger: the tooltip opens immediately on focus and Esc closes it. */
export const KeyboardAndSides: Story = {
  render: () => (
    <div className="grid grid-cols-2 gap-4">
      {sides.map((side) => (
        <Tooltip key={side} side={side} content={`Opens on the ${side}`}>
          <Button variant="secondary" size="sm">
            {side}
          </Button>
        </Tooltip>
      ))}
    </div>
  ),
};

/**
 * On a touch screen (or with touch emulation in the browser dev tools), tap a trigger: the
 * tooltip opens at once, without the hover delay. A second tap on the trigger, a tap outside,
 * blur or Esc closes it. The button's own click handler still runs on every tap (see the count).
 * The truncated text is a tab stop whose full value is only in the tooltip.
 */
export const TouchTap: Story = {
  render: function TouchTapStory() {
    const [clicks, setClicks] = useState(0);
    return (
      <div className="flex w-64 flex-col items-start gap-4">
        <Tooltip content="Runs its own click handler on every tap">
          <Button variant="secondary" size="sm" onClick={() => setClicks((count) => count + 1)}>
            Clicked {clicks} times
          </Button>
        </Tooltip>
        <Tooltip content="Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36">
          <Text as="p" variant="body-sm" truncate tabIndex={0}>
            Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko)
            Chrome/131.0.0.0 Mobile Safari/537.36
          </Text>
        </Tooltip>
      </div>
    );
  },
};

export const LongContent: Story = {
  args: {
    content:
      "Orders are grouped by the region of the store that received them. Totals refresh every few minutes.",
    children: (
      <Button variant="icon-ghost" size="sm" aria-label="About orders">
        <Info aria-hidden="true" className="h-4 w-4" />
      </Button>
    ),
  },
};

export const Disabled: Story = {
  args: {
    content: "Hidden",
    disabled: true,
    children: (
      <Button variant="secondary" size="sm">
        No tooltip
      </Button>
    ),
  },
};
