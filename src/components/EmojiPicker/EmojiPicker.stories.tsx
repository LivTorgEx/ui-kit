import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  ArrowDown,
  ArrowUp,
  Bell,
  CircleAlert,
  CircleCheck,
  Clock,
  Coins,
  Flag,
  Flame,
  Heart,
  Info,
  Lightbulb,
  Lock,
  MapPin,
  Smile,
  Star,
  Target,
  ThumbsDown,
  ThumbsUp,
  TrendingDown,
  TrendingUp,
  Trophy,
  TriangleAlert,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { Button } from "../Button/Button";
import { Popover, PopoverContent, PopoverTrigger } from "../Popover/Popover";
import { Text } from "../Text/Text";
import { EmojiPicker, type EmojiPickerTab } from "./EmojiPicker";

/**
 * Emoji and icon picker panel, for example the Icons group of a chart's drawing toolbar. The
 * category row on top jumps to a section (and follows the scrolling); the grid shows the Unicode
 * emoji under section headings; the bottom tabs switch between Emojis and the caller's Icons
 * content (`renderIcons`). In the grid, the arrows move the highlight, Home and End go to the
 * first and the last emoji, and Enter or Space picks.
 */
const meta: Meta<typeof EmojiPicker> = {
  title: "Components/EmojiPicker",
  component: EmojiPicker,
  tags: ["autodocs"],
  argTypes: {
    onSelect: { control: false },
    renderIcons: { control: false },
    onTabChange: { control: false },
    defaultTab: { control: "select", options: ["emojis", "icons"] },
  },
};

export default meta;
type Story = StoryObj<typeof EmojiPicker>;

/** The last pick, shown next to the picker. */
type Picked = { kind: "emoji"; emoji: string; name: string } | { kind: "icon"; name: string };

const sampleIcons: readonly { name: string; icon: LucideIcon }[] = [
  { name: "Arrow up", icon: ArrowUp },
  { name: "Arrow down", icon: ArrowDown },
  { name: "Trending up", icon: TrendingUp },
  { name: "Trending down", icon: TrendingDown },
  { name: "Target", icon: Target },
  { name: "Flag", icon: Flag },
  { name: "Map pin", icon: MapPin },
  { name: "Star", icon: Star },
  { name: "Heart", icon: Heart },
  { name: "Thumbs up", icon: ThumbsUp },
  { name: "Thumbs down", icon: ThumbsDown },
  { name: "Lightning", icon: Zap },
  { name: "Flame", icon: Flame },
  { name: "Bell", icon: Bell },
  { name: "Clock", icon: Clock },
  { name: "Lock", icon: Lock },
  { name: "Light bulb", icon: Lightbulb },
  { name: "Trophy", icon: Trophy },
  { name: "Coins", icon: Coins },
  { name: "Information", icon: Info },
  { name: "Check", icon: CircleCheck },
  { name: "Alert", icon: CircleAlert },
  { name: "Warning", icon: TriangleAlert },
  { name: "Smile", icon: Smile },
];

/** A sample Icons tab: the caller's icon set as a grid of icon buttons. */
function sampleIconGrid(onPick: (name: string) => void) {
  return () => (
    <div className="grid grid-cols-8 gap-1 p-2">
      {sampleIcons.map(({ name, icon: SampleIcon }) => (
        <Button
          key={name}
          type="button"
          variant="icon-ghost"
          size="sm"
          aria-label={name}
          onClick={() => onPick(name)}
        >
          <SampleIcon aria-hidden="true" className="h-5 w-5" />
        </Button>
      ))}
    </div>
  );
}

function pickedText(picked: Picked | null): string {
  if (!picked) return "Nothing picked yet";
  switch (picked.kind) {
    case "emoji":
      return `Picked ${picked.emoji} ${picked.name}`;
    case "icon":
      return `Picked icon ${picked.name}`;
  }
}

/**
 * In a toolbar popover, as the drawing toolbar's Icons group: a pick closes the popover and the
 * button shows the last picked emoji.
 */
export const Default: Story = {
  render: function ToolbarPopoverStory() {
    const [open, setOpen] = useState(false);
    const [picked, setPicked] = useState<Picked | null>(null);
    const [tab, setTab] = useState<EmojiPickerTab>("emojis");
    const pick = (next: Picked) => {
      setPicked(next);
      setOpen(false);
    };
    return (
      <div className="flex min-h-[32rem] items-start gap-3">
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <Button type="button" variant="icon-ghost" size="sm" aria-label="Icons">
              {picked?.kind === "emoji" ? (
                <Text as="span" variant="body">
                  {picked.emoji}
                </Text>
              ) : (
                <Smile aria-hidden="true" className="h-5 w-5" />
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent side="right" align="start" className="w-auto p-0">
            <EmojiPicker
              defaultTab={tab}
              onTabChange={setTab}
              onSelect={({ emoji, name }) => pick({ kind: "emoji", emoji, name })}
              renderIcons={sampleIconGrid((name) => pick({ kind: "icon", name }))}
            />
          </PopoverContent>
        </Popover>
        <Text variant="caption" tone="muted">
          {pickedText(picked)}
        </Text>
      </div>
    );
  },
};

/** The panel without a popover, on the Emojis tab: the category row, headings and grid. */
export const Panel: Story = {
  render: function PanelStory(args) {
    const [picked, setPicked] = useState<Picked | null>(null);
    return (
      <div className="flex flex-col gap-3">
        <div className="w-fit border border-gray-200 dark:border-gray-800">
          <EmojiPicker
            defaultTab={args.defaultTab}
            onSelect={({ emoji, name }) => setPicked({ kind: "emoji", emoji, name })}
            renderIcons={sampleIconGrid((name) => setPicked({ kind: "icon", name }))}
          />
        </div>
        <Text variant="caption" tone="muted">
          {pickedText(picked)}
        </Text>
      </div>
    );
  },
};

/** The Icons tab open: the caller's content from `renderIcons`. */
export const IconsTab: Story = {
  ...Panel,
  args: { defaultTab: "icons" },
};

/** Without `renderIcons`: only the emoji, with no bottom tab row. */
export const EmojiOnly: Story = {
  render: function EmojiOnlyStory() {
    const [picked, setPicked] = useState<Picked | null>(null);
    return (
      <div className="flex flex-col gap-3">
        <div className="w-fit border border-gray-200 dark:border-gray-800">
          <EmojiPicker onSelect={({ emoji, name }) => setPicked({ kind: "emoji", emoji, name })} />
        </div>
        <Text variant="caption" tone="muted">
          {pickedText(picked)}
        </Text>
      </div>
    );
  },
};
