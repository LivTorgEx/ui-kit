import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Text } from "../Text/Text";
import { Calendar, type CalendarDayRenderResult } from "./Calendar";

/**
 * A month grid. With `onChange` it is a date picker (`sm`): day buttons in a WAI-ARIA grid,
 * `min`/`max` bounds, the selected day and today marked. Keyboard: arrows move by a day or a
 * week, Home/End to the week's ends, PageUp/PageDown by a month (Shift: a year), Enter or Space
 * picks. Without `onChange` it shows per-day content (`lg`, the `TradingCalendar` panel).
 */
const meta: Meta<typeof Calendar> = {
  title: "Components/Calendar",
  component: Calendar,
  tags: ["autodocs"],
  argTypes: {
    month: { control: false },
    onMonthChange: { control: false },
    onChange: { control: false },
    renderDay: { control: false },
    days: { control: false },
    placeholder: { control: false },
    size: { control: "select", options: ["sm", "lg"] },
    weekStartsOn: { control: "select", options: [0, 1] },
  },
};

export default meta;
type Story = StoryObj<typeof Calendar>;

const DECEMBER = new Date(2026, 11, 1);

function pickedText(value: string | null): string {
  return value === null ? "No day picked" : `Picked ${value}`;
}

/** The "Go to date" month: Monday first, days of other months left empty, nothing after today. */
export const DatePicker: Story = {
  render: function DatePickerStory() {
    const [month, setMonth] = useState(DECEMBER);
    const [value, setValue] = useState<string | null>("2026-12-23");
    return (
      <div className="flex w-72 flex-col gap-3">
        <Calendar
          ariaLabel="Go to date"
          month={month}
          onMonthChange={setMonth}
          value={value}
          onChange={setValue}
          weekStartsOn={1}
          showOutsideDays={false}
          max="2026-12-23"
        />
        <Text variant="caption" tone="muted">
          {pickedText(value)}
        </Text>
      </div>
    );
  },
};

/** Days outside `min` and `max` are disabled, and the month buttons stop at the bounds. */
export const Bounds: Story = {
  render: function BoundsStory() {
    const [month, setMonth] = useState(new Date(2026, 10, 1));
    const [value, setValue] = useState<string | null>(null);
    return (
      <div className="flex w-72 flex-col gap-3">
        <Calendar
          ariaLabel="Start date"
          month={month}
          onMonthChange={setMonth}
          value={value}
          onChange={setValue}
          min="2026-11-10"
          max="2026-12-12"
        />
        <Text variant="caption" tone="muted">
          {pickedText(value)}
        </Text>
      </div>
    );
  },
};

/** Days of the neighbouring months show dimmed (the default) and can be picked. */
export const OutsideDays: Story = {
  render: function OutsideDaysStory() {
    const [month, setMonth] = useState(DECEMBER);
    const [value, setValue] = useState<string | null>("2026-11-30");
    return (
      <div className="flex w-72 flex-col gap-3">
        <Calendar
          ariaLabel="Date"
          month={month}
          onMonthChange={setMonth}
          value={value}
          onChange={setValue}
        />
        <Text variant="caption" tone="muted">
          {pickedText(value)}
        </Text>
      </div>
    );
  },
};

/** Month and weekday names from `locale`. */
export const Locale: Story = {
  render: function LocaleStory() {
    const [month, setMonth] = useState(DECEMBER);
    const [value, setValue] = useState<string | null>("2026-12-07");
    return (
      <div className="w-72">
        <Calendar
          ariaLabel="Datum"
          locale="de-DE"
          weekStartsOn={1}
          month={month}
          onMonthChange={setMonth}
          value={value}
          onChange={setValue}
          previousMonthLabel="Vorheriger Monat"
          nextMonthLabel="Nächster Monat"
        />
      </div>
    );
  },
};

const RESULTS: Readonly<Record<string, number>> = {
  "2026-12-02": 1.23,
  "2026-12-03": -4.2,
  "2026-12-09": 3.18,
  "2026-12-14": -0.72,
  "2026-12-22": 0.77,
};

function resultDay(_day: Date, dateKey: string): CalendarDayRenderResult {
  const result = RESULTS[dateKey];
  if (result === undefined) return {};
  return {
    bgClassName: result >= 0 ? "bg-emerald-500/10" : "bg-red-500/10",
    content: (
      <Text as="span" variant="caption" tone={result >= 0 ? "positive" : "loss"}>
        {`${result > 0 ? "+" : ""}${result.toFixed(2)}`}
      </Text>
    ),
  };
}

/** `lg` without `onChange`: tall cells with per-day content (the `TradingCalendar` panel). */
export const Panel: Story = {
  render: function PanelStory() {
    const [month, setMonth] = useState(DECEMBER);
    return (
      <div className="max-w-4xl border border-gray-800 bg-gray-950 p-4">
        <Calendar
          size="lg"
          ariaLabel="Daily results"
          month={month}
          onMonthChange={setMonth}
          renderDay={resultDay}
          dayCellMinHeightClassName="min-h-[70px] sm:min-h-[110px]"
        />
      </div>
    );
  },
};

/** `lg` with `onChange`: the tall cells keep their content and the day numbers are buttons. */
export const SelectablePanel: Story = {
  render: function SelectablePanelStory() {
    const [month, setMonth] = useState(DECEMBER);
    const [value, setValue] = useState<string | null>("2026-12-09");
    return (
      <div className="flex max-w-4xl flex-col gap-3 border border-gray-800 bg-gray-950 p-4">
        <Calendar
          size="lg"
          ariaLabel="Daily results"
          month={month}
          onMonthChange={setMonth}
          value={value}
          onChange={setValue}
          renderDay={resultDay}
          dayCellMinHeightClassName="min-h-[70px] sm:min-h-[110px]"
        />
        <Text variant="caption" tone="muted">
          {pickedText(value)}
        </Text>
      </div>
    );
  },
};

/** `placeholder` replaces the day grid, for example while the days load. */
export const Placeholder: Story = {
  render: () => (
    <div className="w-72">
      <Calendar
        ariaLabel="Date"
        month={DECEMBER}
        onMonthChange={() => undefined}
        placeholder={
          <Text as="p" variant="caption" tone="muted" align="center">
            Loading days…
          </Text>
        }
      />
    </div>
  ),
};
