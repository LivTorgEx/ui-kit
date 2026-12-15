import type { Meta, StoryObj } from "@storybook/react-vite";
import { Text } from "../Text/Text";
import { RelativeTime } from "./RelativeTime";

const referenceNow = new Date(Date.UTC(2026, 11, 11, 14, 3, 22));
const storiesLoadedAt = new Date();

const offsets: readonly { id: string; label: string; offsetMs: number }[] = [
  { id: "now", label: "20 seconds ago", offsetMs: -20_000 },
  { id: "minutes", label: "3 minutes ago", offsetMs: -3 * 60_000 },
  { id: "hours", label: "5 hours ago", offsetMs: -5 * 3_600_000 },
  { id: "yesterday", label: "1 day ago", offsetMs: -26 * 3_600_000 },
  { id: "weeks", label: "2 weeks ago", offsetMs: -15 * 86_400_000 },
  { id: "months", label: "4 months ago", offsetMs: -125 * 86_400_000 },
  { id: "years", label: "2 years ago", offsetMs: -800 * 86_400_000 },
  { id: "future", label: "in 5 hours", offsetMs: 5 * 3_600_000 + 60_000 },
];

const meta: Meta<typeof RelativeTime> = {
  title: "Components/RelativeTime",
  component: RelativeTime,
  tags: ["autodocs"],
  argTypes: {
    live: { control: "boolean" },
    locale: { control: "text" },
    timeZone: { control: "text" },
  },
};

export default meta;
type Story = StoryObj<typeof RelativeTime>;

/** Hover the text to see the absolute UTC time in the tooltip (`title`). */
export const Default: Story = {
  args: { value: new Date(referenceNow.getTime() - 3 * 60_000), now: referenceNow },
};

/** Without `now`, the text follows the shared clock and refreshes every 30 seconds. */
export const Live: Story = {
  render: (args) => (
    <Text variant="body-sm">
      Stories loaded <RelativeTime {...args} value={storiesLoadedAt} />
    </Text>
  ),
};

export const Offsets: Story = {
  render: (args) => (
    <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
      {offsets.map((entry) => (
        <div key={entry.id} className="contents">
          <dt className="text-gray-500">{entry.label}</dt>
          <dd className="text-gray-900 dark:text-gray-100">
            <RelativeTime
              {...args}
              value={new Date(referenceNow.getTime() + entry.offsetMs)}
              now={referenceNow}
            />
          </dd>
        </div>
      ))}
    </dl>
  ),
};

export const OtherTimeZoneAndLocale: Story = {
  args: {
    value: new Date(referenceNow.getTime() - 2 * 3_600_000),
    now: referenceNow,
    locale: "de",
    timeZone: "Europe/Berlin",
  },
};

export const InvalidDate: Story = {
  args: { value: new Date(Number.NaN) },
};
