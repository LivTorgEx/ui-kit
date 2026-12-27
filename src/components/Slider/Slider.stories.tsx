import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Text } from "../Text/Text";
import { Slider, type SliderRangeValue } from "./Slider";

const meta: Meta<typeof Slider> = {
  title: "Components/Slider",
  component: Slider,
  tags: ["autodocs"],
  argTypes: {
    disabled: { control: "boolean" },
    size: { control: "select", options: ["sm", "md"] },
    direction: { control: "select", options: [undefined, "long", "short"] },
    min: { control: "number" },
    max: { control: "number" },
    step: { control: "number" },
    valueInput: { control: "boolean" },
    range: { control: false },
  },
};

export default meta;
type Story = StoryObj<typeof Slider>;

export const Default: Story = {
  args: {
    "aria-label": "Allocation percentage",
    min: 0,
    max: 100,
    step: 1,
    defaultValue: 50,
    marks: [0, 25, 50, 75, 100].map((value) => ({
      value,
      label: `${value}%`,
    })),
  },
};

export const WithValueInput: Story = {
  args: {
    "aria-label": "Margin % of deposit",
    min: 1,
    max: 100,
    step: 1,
    defaultValue: 40,
    valueInput: true,
    valueSuffix: "%",
    marks: [1, 25, 50, 75, 100].map((value) => ({
      value,
      label: `${value}%`,
    })),
  },
};

export const Disabled: Story = {
  args: {
    "aria-label": "Allocation percentage",
    min: 0,
    max: 100,
    step: 1,
    defaultValue: 25,
    disabled: true,
    marks: [0, 25, 50, 75, 100].map((value) => ({
      value,
      label: `${value}%`,
    })),
  },
};

export const Sizes: Story = {
  render: () => (
    <div className="flex max-w-md flex-col gap-4 border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
      <div>
        <p className="mb-1 text-sm text-gray-700 dark:text-gray-200">Small</p>
        <Slider aria-label="Small slider" size="sm" defaultValue={35} />
      </div>
      <div>
        <p className="mb-1 text-sm text-gray-700 dark:text-gray-200">Medium</p>
        <Slider aria-label="Medium slider" size="md" defaultValue={65} />
      </div>
    </div>
  ),
};

export const TradingDirections: Story = {
  render: () => (
    <div className="flex max-w-md flex-col gap-4 border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
      <div>
        <p className="mb-1 text-sm text-gray-700 dark:text-gray-200">Long</p>
        <Slider
          aria-label="Long grid progress"
          size="sm"
          min={0}
          max={10}
          value={6}
          direction="long"
          readOnly
          className="pointer-events-none cursor-default"
        />
      </div>
      <div>
        <p className="mb-1 text-sm text-gray-700 dark:text-gray-200">Short</p>
        <Slider
          aria-label="Short grid progress"
          size="sm"
          min={0}
          max={10}
          value={3}
          direction="short"
          readOnly
          className="pointer-events-none cursor-default"
        />
      </div>
    </div>
  ),
};

/**
 * Two thumbs on one track (`range`): the value is `[from, to]`, the part between the thumbs is
 * filled, and each thumb stops at the other. With `valueInput` the from field sits before the
 * track and the to field after it.
 */
export const Range: Story = {
  args: {
    range: true,
    "aria-label": "Minutes",
    min: 1,
    max: 59,
    step: 1,
    defaultValue: [1, 59],
    valueInput: true,
  },
};

/** A controlled range with marks; the thumbs meet without crossing. */
export const RangeControlled: Story = {
  render: function RangeControlledStory() {
    const [value, setValue] = useState<SliderRangeValue>([4, 12]);
    return (
      <div className="flex max-w-md flex-col gap-3">
        <Slider
          range
          aria-label="Hours"
          min={1}
          max={24}
          step={1}
          value={value}
          onValueChange={setValue}
          marks={[1, 6, 12, 18, 24].map((mark) => ({ value: mark, label: `${mark}h` }))}
        />
        <Text variant="caption" tone="muted">{`from ${value[0]} to ${value[1]}`}</Text>
      </div>
    );
  },
};

/** Range thumbs in the small size, trading directions and the disabled state. */
export const RangeStates: Story = {
  render: () => (
    <div className="flex max-w-md flex-col gap-4 border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
      <Slider range aria-label="Small range" size="sm" defaultValue={[20, 60]} />
      <Slider range aria-label="Long range" direction="long" defaultValue={[10, 40]} />
      <Slider range aria-label="Short range" direction="short" defaultValue={[55, 90]} />
      <Slider
        range
        aria-label="Disabled range"
        defaultValue={[30, 70]}
        disabled
        valueInput
        valueSuffix="%"
      />
      <Slider range aria-label="Meeting thumbs" defaultValue={[50, 50]} />
    </div>
  ),
};
