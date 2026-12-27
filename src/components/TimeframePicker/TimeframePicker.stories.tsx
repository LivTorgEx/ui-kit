import { useState } from "react";
import { Settings2 } from "lucide-react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "../Button/Button";
import {
  TimeframePicker,
  type TimeframePickerEntry,
  type TimeframePickerOption,
  type TimeframePickerQueryOption,
  type TimeframePickerSection,
} from "./TimeframePicker";

const OPTIONS: TimeframePickerOption[] = [
  { value: "60", label: "1m", menuLabel: "1 minute", group: "Minutes" },
  { value: "300", label: "5m", menuLabel: "5 minutes", group: "Minutes" },
  { value: "900", label: "15m", menuLabel: "15 minutes", group: "Minutes" },
  { value: "1800", label: "30m", menuLabel: "30 minutes", group: "Minutes" },
  { value: "3600", label: "1H", menuLabel: "1 hour", group: "Hours" },
  { value: "14400", label: "4H", menuLabel: "4 hours", group: "Hours" },
];

/** The unit letters of the story parser: name and menu group. */
const UNITS = {
  s: { name: "second", group: "Seconds" },
  m: { name: "minute", group: "Minutes" },
  h: { name: "hour", group: "Hours" },
  D: { name: "day", group: "Days" },
  W: { name: "week", group: "Days" },
  M: { name: "month", group: "Days" },
} satisfies Record<string, { name: string; group: string }>;

type IntervalUnit = keyof typeof UNITS;

/** The unit of a typed letter: `d` and `w` read as days and weeks. */
function unitOf(letter: string): IntervalUnit | null {
  switch (letter) {
    case "s":
    case "m":
    case "h":
    case "D":
    case "W":
    case "M":
      return letter;
    case "d":
      return "D";
    case "w":
      return "W";
    default:
      return null;
  }
}

/** A story interval: the label is the value ("2h"), the long label spells the unit out. */
function interval(count: number, unit: IntervalUnit): TimeframePickerOption {
  const { name, group } = UNITS[unit];
  return {
    value: `${count}${unit}`,
    label: `${count}${unit}`,
    menuLabel: `${count} ${name}${count === 1 ? "" : "s"}`,
    group,
  };
}

/** Every interval of the full menu, by group. */
const INTERVALS: TimeframePickerOption[] = [
  interval(1, "s"),
  interval(5, "s"),
  interval(15, "s"),
  interval(30, "s"),
  interval(1, "m"),
  interval(3, "m"),
  interval(5, "m"),
  interval(15, "m"),
  interval(30, "m"),
  interval(45, "m"),
  interval(1, "h"),
  interval(2, "h"),
  interval(3, "h"),
  interval(4, "h"),
  interval(1, "D"),
  interval(1, "W"),
  interval(1, "M"),
  interval(3, "M"),
];

/** The same intervals with the seconds disabled, each with its reason. */
const INTERVALS_WITH_DISABLED: TimeframePickerOption[] = INTERVALS.map((option) =>
  option.group === "Seconds"
    ? { ...option, disabled: true, disabledReason: "Needs trade data" }
    : option,
);

/**
 * The caller's parser of the story: "2h", "10 m" or "3D" is a count and a unit letter. The
 * picker itself never parses the text.
 */
function parseInterval(
  query: string,
  options: readonly TimeframePickerOption[],
): TimeframePickerQueryOption[] {
  const match = /^(\d+)\s*([a-zA-Z])$/.exec(query.trim());
  if (!match) return [];
  const count = Number(match[1]);
  const unit = unitOf(match[2]);
  if (count < 1 || unit === null) return [];
  const parsed = interval(count, unit);
  const known = options.some((option) => option.value === parsed.value);
  return [{ ...parsed, action: known ? "pick" : "add" }];
}

/** The interval of an added value ("10m"), or `null`. */
function intervalOfValue(value: string): TimeframePickerOption | null {
  const match = /^(\d+)([smhDWM])$/.exec(value);
  const unit = match ? unitOf(match[2]) : null;
  return match && unit ? interval(Number(match[1]), unit) : null;
}

/** The tick and range entries of the extra sections. */
function sectionEntries(suffix: string, name: string): TimeframePickerEntry[] {
  return [1, 10, 100, 1000].map((count) => ({
    value: `${count}${suffix}`,
    label: `${count}${suffix}`,
    menuLabel: `${count} ${name}${count === 1 ? "" : "s"}`,
  }));
}

const TICKS = sectionEntries("T", "tick");
const RANGES = sectionEntries("R", "range");

/** Where the chart's bars come from: an interval, a tick count or a range size. */
type StoryBars =
  | { kind: "interval"; value: string }
  | { kind: "ticks"; value: string }
  | { kind: "ranges"; value: string };

/** The Ticks and Ranges sections for the current bars. */
function storySections(
  bars: StoryBars,
  setBars: (bars: StoryBars) => void,
): TimeframePickerSection[] {
  return [
    {
      id: "ticks",
      label: "Ticks",
      options: TICKS,
      value: bars.kind === "ticks" ? bars.value : null,
      onSelect: (value) => setBars({ kind: "ticks", value }),
    },
    {
      id: "ranges",
      label: "Ranges",
      options: RANGES,
      value: bars.kind === "ranges" ? bars.value : null,
      onSelect: (value) => setBars({ kind: "ranges", value }),
    },
  ];
}

/**
 * Timeframe control for chart headers: favorite timeframes inline (the current one in the accent
 * color), and a chevron menu with every timeframe as a chip under its group, four per row: the
 * current one marked, a star on hover (always when starred) that adds or removes the favorite
 * without picking or closing. Optional: a title with the edit-list pencil, "Search or add",
 * extra sections with their own values (Ticks, Ranges) and disabled entries with a reason.
 */
const meta = {
  title: "Components/TimeframePicker",
  component: TimeframePicker,
  tags: ["autodocs"],
  args: {
    options: OPTIONS,
    value: "900",
    onChange: () => {},
    ariaLabel: "Chart timeframe",
  },
} satisfies Meta<typeof TimeframePicker>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Favorites with stars in the menu; un-star 15m while it is current and it stays inline. */
export const Favorites: Story = {
  render: function FavoritesStory(args) {
    const [value, setValue] = useState("900");
    const [favorites, setFavorites] = useState<string[]>(["60", "300", "900", "3600", "14400"]);
    return (
      <TimeframePicker
        {...args}
        value={value}
        onChange={setValue}
        favorites={favorites}
        onFavoritesChange={setFavorites}
      />
    );
  },
};

/** Without `favorites` every option shows inline, and the menu has no stars. */
export const AllInline: Story = {
  render: function AllInlineStory(args) {
    const [value, setValue] = useState("900");
    return <TimeframePicker {...args} value={value} onChange={setValue} />;
  },
};

/** The current timeframe (30m) is not a favorite, so it shows inline next to the favorites. */
export const CurrentNotFavorite: Story = {
  render: function CurrentNotFavoriteStory(args) {
    const [value, setValue] = useState("1800");
    const [favorites, setFavorites] = useState<string[]>(["60", "900", "3600"]);
    return (
      <TimeframePicker
        {...args}
        value={value}
        onChange={setValue}
        favorites={favorites}
        onFavoritesChange={setFavorites}
      />
    );
  },
};

/**
 * The full interval menu: the title "Chart interval" with the edit-list pencil, "Search or add",
 * the Seconds, Minutes, Hours and Days chips with stars, and the Ticks and Ranges sections. Type
 * "2h" to find a chip, "10m" to add one (Enter picks it), or press the pencil to remove chips;
 * a removed interval can be typed again. Picking a tick or a range shows it inline.
 */
export const IntervalMenu: Story = {
  render: function IntervalMenuStory(args) {
    const [options, setOptions] = useState<TimeframePickerOption[]>(INTERVALS);
    const [removed, setRemoved] = useState<TimeframePickerOption[]>([]);
    const [bars, setBars] = useState<StoryBars>({ kind: "interval", value: "15m" });
    const [favorites, setFavorites] = useState<string[]>(["1m", "5m", "15m", "1h", "4h", "1D"]);
    const [query, setQuery] = useState("");
    // A removed interval typed again is picked back, not added.
    const typed = parseInterval(query, options).map(
      (result): TimeframePickerQueryOption =>
        removed.some((option) => option.value === result.value)
          ? { ...result, action: "pick" }
          : result,
    );

    const add = (value: string) => {
      const option = intervalOfValue(value);
      if (!option) return;
      setOptions((current) => [...current, option]);
      setBars({ kind: "interval", value: option.value });
    };

    const pickRemoved = (value: string) => {
      const option = removed.find((item) => item.value === value);
      if (option) {
        setRemoved((current) => current.filter((item) => item.value !== value));
        setOptions((current) => [...current, option]);
      }
      setBars({ kind: "interval", value });
    };

    return (
      <TimeframePicker
        {...args}
        options={options}
        value={bars.kind === "interval" ? bars.value : ""}
        onChange={pickRemoved}
        favorites={favorites}
        onFavoritesChange={setFavorites}
        menuTitle="Chart interval"
        searchable
        searchPlaceholder="Search or add: 5m, 2h, 1D"
        query={query}
        onQueryChange={setQuery}
        queryOptions={typed}
        onAdd={add}
        extraSections={storySections(bars, setBars)}
        onRemove={(value) => {
          const option = options.find((item) => item.value === value);
          if (!option) return;
          setOptions((current) => current.filter((item) => item.value !== value));
          setRemoved((current) => [...current, option]);
          setFavorites((current) => current.filter((item) => item !== value));
        }}
      />
    );
  },
};

/**
 * "Search or add" alone: the search filters the chips by their short and long labels; a typed
 * interval that the menu does not list ("2h", "90m") shows first as an "Add" chip.
 */
export const SearchOrAdd: Story = {
  render: function SearchOrAddStory(args) {
    const [options, setOptions] = useState<TimeframePickerOption[]>(
      INTERVALS.filter((option) => option.group !== "Seconds"),
    );
    const [value, setValue] = useState("15m");
    const [query, setQuery] = useState("");
    return (
      <TimeframePicker
        {...args}
        options={options}
        value={value}
        onChange={setValue}
        searchable
        searchPlaceholder="Search or add: 5m, 2h, 1D"
        query={query}
        onQueryChange={setQuery}
        queryOptions={parseInterval(query, options)}
        onAdd={(added) => {
          const option = intervalOfValue(added);
          if (!option) return;
          setOptions((current) => [...current, option]);
          setValue(option.value);
        }}
      />
    );
  },
};

/** A search started from outside: the menu opens with "4" typed, as after a digit on a chart. */
export const SeededSearch: Story = {
  render: function SeededSearchStory(args) {
    const [value, setValue] = useState("15m");
    const [open, setOpen] = useState(false);
    return (
      <div className="flex items-center gap-2">
        <TimeframePicker
          {...args}
          options={INTERVALS}
          value={value}
          onChange={setValue}
          open={open}
          onOpenChange={setOpen}
          searchable
          searchPlaceholder="Search or add: 5m, 2h, 1D"
          query="4"
        />
        <Button type="button" size="sm" variant="secondary" onClick={() => setOpen(true)}>
          Type 4
        </Button>
      </div>
    );
  },
};

/**
 * Ticks and Ranges with their own values: picking "100T" calls the section's `onSelect` (not
 * `onChange`) and, as the value is not an interval, the tick entry shows inline.
 */
export const ExtraSections: Story = {
  render: function ExtraSectionsStory(args) {
    const [bars, setBars] = useState<StoryBars>({ kind: "ticks", value: "100T" });
    return (
      <TimeframePicker
        {...args}
        options={INTERVALS.filter((option) => option.group !== "Seconds")}
        value={bars.kind === "interval" ? bars.value : ""}
        onChange={(value) => setBars({ kind: "interval", value })}
        favorites={["1m", "15m", "1h"]}
        menuTitle="Chart interval"
        extraSections={storySections(bars, setBars)}
      />
    );
  },
};

/**
 * Disabled entries keep their place: the seconds chips cannot be picked and their reason shows
 * once under the Seconds section; a disabled inline button has it in its tooltip.
 */
export const DisabledEntries: Story = {
  render: function DisabledEntriesStory(args) {
    const [value, setValue] = useState("15m");
    return (
      <TimeframePicker
        {...args}
        options={INTERVALS_WITH_DISABLED}
        value={value}
        onChange={setValue}
        favorites={["1s", "1m", "15m", "1h"]}
        menuTitle="Chart interval"
      />
    );
  },
};

/**
 * Edit mode, opened and controlled from outside: every timeframe chip has a remove button
 * instead of its star; the pencil (pressed) ends edit mode, as does closing the menu.
 */
export const EditMode: Story = {
  render: function EditModeStory(args) {
    const [options, setOptions] = useState<TimeframePickerOption[]>(INTERVALS);
    const [value, setValue] = useState("15m");
    const [favorites, setFavorites] = useState<string[]>(["1m", "15m", "1h"]);
    const [open, setOpen] = useState(true);
    const [editing, setEditing] = useState(true);
    return (
      <div className="flex items-center gap-2">
        <TimeframePicker
          {...args}
          options={options}
          value={value}
          onChange={setValue}
          favorites={favorites}
          onFavoritesChange={setFavorites}
          menuTitle="Chart interval"
          open={open}
          onOpenChange={setOpen}
          editing={editing}
          onEditingChange={setEditing}
          onRemove={(removed) => {
            setOptions((current) => current.filter((option) => option.value !== removed));
            setFavorites((current) => current.filter((item) => item !== removed));
          }}
        />
        <Button
          type="button"
          size="sm"
          variant="secondary"
          onClick={() => {
            setEditing(true);
            setOpen(true);
          }}
        >
          Edit intervals
        </Button>
      </div>
    );
  },
};

/** The menu opened and closed from outside with `open` and `onOpenChange`. */
export const ControlledOpen: Story = {
  render: function ControlledOpenStory(args) {
    const [value, setValue] = useState("900");
    const [open, setOpen] = useState(false);
    return (
      <div className="flex items-center gap-2">
        <TimeframePicker
          {...args}
          value={value}
          onChange={setValue}
          open={open}
          onOpenChange={setOpen}
          menuTitle="Chart interval"
        />
        <Button type="button" size="sm" variant="secondary" onClick={() => setOpen(!open)}>
          {open ? "Close menu" : "Open menu"}
        </Button>
      </div>
    );
  },
};

/** `collapsed` for narrow toolbars: only the current timeframe shows inline. */
export const Collapsed: Story = {
  render: function CollapsedStory(args) {
    const [value, setValue] = useState("900");
    const [favorites, setFavorites] = useState<string[]>(["60", "300", "900", "3600"]);
    return (
      <TimeframePicker
        {...args}
        value={value}
        onChange={setValue}
        favorites={favorites}
        onFavoritesChange={setFavorites}
        collapsed
      />
    );
  },
};

/** In a chart header next to other `sm` toolbar buttons. */
export const InChartHeader: Story = {
  render: function InChartHeaderStory(args) {
    const [value, setValue] = useState("900");
    const [favorites, setFavorites] = useState<string[]>(OPTIONS.map((option) => option.value));
    return (
      <div className="flex items-center gap-1 border-b border-gray-800 bg-black px-2 py-1.5">
        <TimeframePicker
          {...args}
          value={value}
          onChange={setValue}
          favorites={favorites}
          onFavoritesChange={setFavorites}
        />
        <Button type="button" size="sm" variant="ghost">
          <Settings2 aria-hidden="true" size={16} className="mr-1" />
          Settings
        </Button>
      </div>
    );
  },
};

export const Disabled: Story = {
  args: { disabled: true },
};
