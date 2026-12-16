import { useState } from "react";
import { Settings2 } from "lucide-react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "../Button/Button";
import { TimeframePicker, type TimeframePickerOption } from "./TimeframePicker";

const OPTIONS: TimeframePickerOption[] = [
  { value: "60", label: "1m", menuLabel: "1 minute", group: "Minutes" },
  { value: "300", label: "5m", menuLabel: "5 minutes", group: "Minutes" },
  { value: "900", label: "15m", menuLabel: "15 minutes", group: "Minutes" },
  { value: "1800", label: "30m", menuLabel: "30 minutes", group: "Minutes" },
  { value: "3600", label: "1H", menuLabel: "1 hour", group: "Hours" },
  { value: "14400", label: "4H", menuLabel: "4 hours", group: "Hours" },
];

/**
 * Timeframe control for chart headers: favorite timeframes inline (the current one in the accent
 * color), and a chevron menu with every timeframe by group, a check on the current one and a star
 * per row that adds or removes the favorite without picking the timeframe or closing the menu.
 * The current timeframe always shows inline, also when it is not a favorite.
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
