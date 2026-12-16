import { useEffect, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Text } from "../Text/Text";
import { Marquee } from "./Marquee";

interface TickerItem {
  id: string;
  name: string;
  value: number;
}

const ITEMS: TickerItem[] = [
  { id: "alpha", name: "ALPHA", value: 412 },
  { id: "bravo", name: "BRAVO", value: 388 },
  { id: "charlie", name: "CHARLIE", value: 301 },
  { id: "delta", name: "DELTA", value: 276 },
  { id: "echo", name: "ECHO", value: 254 },
  { id: "foxtrot", name: "FOXTROT", value: 219 },
  { id: "golf", name: "GOLF", value: 187 },
  { id: "hotel", name: "HOTEL", value: 163 },
  { id: "india", name: "INDIA", value: 140 },
  { id: "juliett", name: "JULIETT", value: 121 },
];

function renderItems(items: TickerItem[]) {
  return items.map((item) => (
    <span key={item.id} className="inline-flex items-baseline gap-1.5">
      <Text as="span" variant="body-sm" weight="medium">
        {item.name}
      </Text>
      <Text as="span" variant="metric" tone="positive">
        {item.value}
      </Text>
    </span>
  ));
}

/**
 * Horizontal running line (ticker). The content moves right to left at `speed` px/s and loops
 * without a seam; the repeat copy is hidden from assistive technology. It pauses while hovered or
 * while keyboard focus is inside (the line itself is focusable; a mouse click does not pause it),
 * and stands still, scrollable sideways without a visible scrollbar, with reduced motion. Live
 * content (changing values, reordered items) does not restart or jump the motion. Content narrower
 * than the line still loops. The height follows the content.
 */
const meta: Meta<typeof Marquee> = {
  title: "Components/Marquee",
  component: Marquee,
  tags: ["autodocs"],
  argTypes: {
    children: { control: false },
    gap: { control: "inline-radio", options: ["sm", "md", "lg"] },
    speed: { control: { type: "number", min: 0, step: 10 } },
  },
  args: {
    ariaLabel: "Top movers",
    speed: 40,
    gap: "md",
    pauseOnHover: true,
  },
};

export default meta;
type Story = StoryObj<typeof Marquee>;

export const Default: Story = {
  render: (args) => (
    <div className="max-w-2xl">
      <Marquee {...args}>{renderItems(ITEMS)}</Marquee>
    </div>
  ),
};

function LiveTicker() {
  const [items, setItems] = useState(ITEMS);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setItems((current) =>
        current
          .map((item) => ({
            ...item,
            value: Math.max(1, item.value + Math.round((Math.random() - 0.5) * 80)),
          }))
          .sort((left, right) => right.value - left.value),
      );
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className="flex h-9 max-w-2xl items-center">
      <div className="min-w-0 flex-1">
        <Marquee ariaLabel="Top movers">{renderItems(items)}</Marquee>
      </div>
    </div>
  );
}

/** Values change and items reorder every second inside a 36px bar; the motion never restarts. */
export const LiveValues: Story = {
  render: () => <LiveTicker />,
};

/** Content narrower than the line still loops: it leaves on the left and returns on the right. */
export const ShortContent: Story = {
  render: (args) => (
    <div className="max-w-2xl">
      <Marquee {...args}>{renderItems(ITEMS.slice(0, 2))}</Marquee>
    </div>
  ),
};

export const Gaps: Story = {
  render: (args) => (
    <div className="flex max-w-2xl flex-col gap-4">
      <Marquee {...args} gap="sm" ariaLabel="Top movers, small gap">
        {renderItems(ITEMS)}
      </Marquee>
      <Marquee {...args} gap="md" ariaLabel="Top movers, medium gap">
        {renderItems(ITEMS)}
      </Marquee>
      <Marquee {...args} gap="lg" ariaLabel="Top movers, large gap">
        {renderItems(ITEMS)}
      </Marquee>
    </div>
  ),
};
