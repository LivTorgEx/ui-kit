import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";

import { Checkbox } from "./Checkbox";

const meta: Meta<typeof Checkbox> = {
  title: "Components/Checkbox",
  component: Checkbox,
  tags: ["autodocs"],
  argTypes: {
    defaultChecked: { control: "boolean" },
    disabled: { control: "boolean" },
  },
};

export default meta;
type Story = StoryObj<typeof Checkbox>;

export const Unchecked: Story = {
  args: { "aria-label": "Enable notifications" },
};

export const Checked: Story = {
  args: { "aria-label": "Enable notifications", defaultChecked: true },
};

export const Disabled: Story = {
  args: { "aria-label": "Enable notifications", defaultChecked: true, disabled: true },
};

export const WithLabel: Story = {
  render: (args) => (
    <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-gray-700 dark:text-gray-200">
      <Checkbox {...args} />
      Enable notifications
    </label>
  ),
};

export const Indeterminate: Story = {
  args: { "aria-label": "Select all rows", indeterminate: true },
};

/** A "select all" box: indeterminate while only some items are checked. */
export const SelectAll: Story = {
  render: function SelectAllStory() {
    const options = ["Region A", "Region B", "Region C"];
    const [checked, setChecked] = useState<readonly string[]>(["Region B"]);
    const allChecked = checked.length === options.length;

    return (
      <div className="flex flex-col gap-2 text-sm text-gray-700 dark:text-gray-200">
        <label className="inline-flex cursor-pointer items-center gap-2 font-medium">
          <Checkbox
            checked={allChecked}
            indeterminate={checked.length > 0 && !allChecked}
            onChange={() => setChecked(allChecked ? [] : options)}
          />
          All regions
        </label>
        {options.map((option) => (
          <label key={option} className="inline-flex cursor-pointer items-center gap-2 pl-6">
            <Checkbox
              checked={checked.includes(option)}
              onChange={() =>
                setChecked((current) =>
                  current.includes(option)
                    ? current.filter((value) => value !== option)
                    : [...current, option],
                )
              }
            />
            {option}
          </label>
        ))}
      </div>
    );
  },
};
