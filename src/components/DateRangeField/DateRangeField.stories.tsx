import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Text } from "../Text/Text";
import { DateRangeField } from "./DateRangeField";
import {
  formatDateRange,
  resolveDateRangePreset,
  type DateRangeCustomPreset,
  type DateRangeValue,
} from "./dateRange";

/**
 * A button that opens presets and, with `allowCustom`, From and To inputs. Values are
 * "YYYY-MM-DD" calendar dates, both inclusive; presets resolve from today in `timeZone` when
 * picked. Keyboard: Enter or Space opens and focuses the selected preset; ArrowUp/ArrowDown,
 * Home and End move; Enter or Space picks; Tab reaches the date inputs, where Enter applies;
 * Esc closes and returns focus to the button.
 */
const meta: Meta<typeof DateRangeField> = {
  title: "Components/DateRangeField",
  component: DateRangeField,
  tags: ["autodocs"],
  argTypes: {
    value: { control: false },
    onChange: { control: false },
    customPresets: { control: false },
    boundsErrorText: { control: false },
    fieldSize: { control: "select", options: ["xs", "sm", "md"] },
  },
};

export default meta;
type Story = StoryObj<typeof DateRangeField>;

function initialValue(): DateRangeValue {
  return { preset: "last_30_days", ...resolveDateRangePreset("last_30_days", new Date()) };
}

function Selected({ value }: { value: DateRangeValue<string> }) {
  return (
    <Text variant="caption" tone="muted">
      {`preset: ${value.preset}, from ${value.from} to ${value.to} (${formatDateRange(value)})`}
    </Text>
  );
}

export const Default: Story = {
  render: function DefaultStory() {
    const [value, setValue] = useState(initialValue);
    return (
      <div className="flex flex-col items-start gap-3">
        <DateRangeField value={value} onChange={setValue} ariaLabel="Period" />
        <Selected value={value} />
      </div>
    );
  },
};

export const WithLabel: Story = {
  render: function WithLabelStory() {
    const [value, setValue] = useState(initialValue);
    return (
      <div className="flex flex-col items-start gap-3">
        <DateRangeField value={value} onChange={setValue} label="Visits between" />
        <Selected value={value} />
      </div>
    );
  },
};

/** A custom range shows its dates on the button. */
export const CustomRange: Story = {
  render: function CustomRangeStory() {
    const [value, setValue] = useState<DateRangeValue>({
      preset: "custom",
      from: "2026-11-02",
      to: "2026-11-20",
    });
    return (
      <div className="flex flex-col items-start gap-3">
        <DateRangeField value={value} onChange={setValue} ariaLabel="Period" />
        <Selected value={value} />
      </div>
    );
  },
};

type WeekPreset = "last_12_weeks" | "last_26_weeks" | "last_52_weeks";

function weekPresets(): readonly DateRangeCustomPreset<WeekPreset>[] {
  const today = resolveDateRangePreset("today", new Date()).to;
  const start = (weeks: number) => {
    const date = new Date(`${today}T00:00:00Z`);
    date.setUTCDate(date.getUTCDate() - weeks * 7 + 1);
    return date.toISOString().slice(0, 10);
  };
  return [
    { id: "last_12_weeks", label: "Last 12 weeks", range: { from: start(12), to: today } },
    { id: "last_26_weeks", label: "Last 26 weeks", range: { from: start(26), to: today } },
    { id: "last_52_weeks", label: "Last 52 weeks", range: { from: start(52), to: today } },
  ];
}

/**
 * App presets through `customPresets` (here weeks), with `presets={[]}` to hide the built-in
 * ones. The value's `preset` is then the app preset id.
 */
export const CustomPresets: Story = {
  render: function CustomPresetsStory() {
    const [options] = useState(weekPresets);
    const [value, setValue] = useState<DateRangeValue<WeekPreset>>(() => ({
      preset: "last_12_weeks",
      ...options[0].range,
    }));
    return (
      <div className="flex flex-col items-start gap-3">
        <DateRangeField
          value={value}
          onChange={setValue}
          presets={[]}
          customPresets={options}
          ariaLabel="Period"
        />
        <Selected value={value} />
      </div>
    );
  },
};

/** `min` and `max` bound the custom inputs; a date outside them, or To before From, blocks Apply. */
export const Bounds: Story = {
  render: function BoundsStory() {
    const [value, setValue] = useState<DateRangeValue>({
      preset: "custom",
      from: "2026-10-05",
      to: "2026-10-18",
    });
    return (
      <div className="flex flex-col items-start gap-3">
        <DateRangeField
          value={value}
          onChange={setValue}
          presets={["this_month", "last_month"]}
          min="2026-10-01"
          max="2026-11-30"
          label="Tracked since Oct 1"
        />
        <Selected value={value} />
      </div>
    );
  },
};

/** Presets only, without custom inputs. */
export const PresetsOnly: Story = {
  render: function PresetsOnlyStory() {
    const [value, setValue] = useState(initialValue);
    return (
      <DateRangeField
        value={value}
        onChange={setValue}
        presets={["today", "yesterday", "last_7_days", "last_30_days"]}
        allowCustom={false}
        ariaLabel="Period"
        fieldSize="xs"
      />
    );
  },
};

export const Disabled: Story = {
  render: () => (
    <DateRangeField value={initialValue()} onChange={() => undefined} ariaLabel="Period" disabled />
  ),
};
