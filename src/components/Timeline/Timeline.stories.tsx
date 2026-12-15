import type { Meta, StoryObj } from "@storybook/react-vite";
import { CircleCheck, FilePen, Link2, PackageCheck, Pencil, Trash, Truck } from "lucide-react";
import { ActionMenu } from "../ActionMenu/ActionMenu";
import { Badge } from "../Badge/Badge";
import { RelativeTime } from "../RelativeTime/RelativeTime";
import { Timeline } from "./Timeline";
import { TimelineItem } from "./TimelineItem";

/**
 * Events in order as an `<ol>`. Each `TimelineItem` has a marker (an icon, or a dot), a title,
 * the time, optional meta and optional details. Icons are decorative; the title carries the
 * meaning.
 */
const meta: Meta<typeof Timeline> = {
  title: "Components/Timeline",
  component: Timeline,
  tags: ["autodocs"],
  argTypes: {
    children: { control: false },
  },
};

export default meta;
type Story = StoryObj<typeof Timeline>;

const now = new Date("2026-12-11T14:03:00Z");

function at(minutesAgo: number) {
  return <RelativeTime value={new Date(now.getTime() - minutesAgo * 60_000)} now={now} />;
}

export const Default: Story = {
  render: () => (
    <div className="max-w-xl">
      <Timeline ariaLabel="Order 1042 history">
        <TimelineItem
          icon={<CircleCheck />}
          title="Order delivered"
          time={at(12)}
          meta="Signed by the recipient"
        />
        <TimelineItem
          icon={<Truck />}
          title="Shipment sent"
          time={at(26 * 60)}
          meta="Carrier B, parcel 5531"
        >
          Two boxes, 4.2 kg in total.
        </TimelineItem>
        <TimelineItem
          icon={<FilePen />}
          title="Address changed"
          time={at(30 * 60)}
          meta="By the store team"
        >
          New address: 12 Harbour Street, Region A.
        </TimelineItem>
        <TimelineItem icon={<PackageCheck />} title="Order placed" time={at(3 * 24 * 60)} />
      </Timeline>
    </div>
  ),
};

/** Without icons every marker is a dot. Titles may hold rich content such as a badge. */
export const Dots: Story = {
  render: () => (
    <div className="max-w-xl">
      <Timeline ariaLabel="Recent changes">
        <TimelineItem
          title={
            <span className="flex flex-wrap items-center gap-2">
              Status changed <Badge variant="success">Open</Badge>
            </span>
          }
          time={at(5)}
        />
        <TimelineItem title="Note added" time={at(90)} meta="Region A" />
        <TimelineItem title="Item created" time={at(2 * 24 * 60)} />
      </Timeline>
    </div>
  ),
};

const noop = () => {};

/**
 * `id` makes an item a deep-link target (`#note-2`); scrolling to it is up to the page.
 * `actions` sits at the end of the title row, after the time, and stays end-aligned when the row
 * wraps.
 */
export const WithIdsAndActions: Story = {
  render: () => (
    <div className="max-w-xl">
      <Timeline ariaLabel="Notes">
        <TimelineItem
          id="note-2"
          title="Alex Kim"
          time={at(5)}
          meta="Edited"
          actions={
            <ActionMenu
              label="Note actions"
              items={[
                {
                  kind: "action",
                  id: "copy",
                  label: "Copy link",
                  icon: <Link2 size={14} />,
                  onSelect: noop,
                },
                {
                  kind: "action",
                  id: "edit",
                  label: "Edit",
                  icon: <Pencil size={14} />,
                  onSelect: noop,
                },
                { kind: "separator", id: "separator" },
                {
                  kind: "action",
                  id: "delete",
                  label: "Delete",
                  icon: <Trash size={14} />,
                  tone: "danger",
                  onSelect: noop,
                },
              ]}
            />
          }
        >
          The second box arrived damaged. Photos are attached below.
        </TimelineItem>
        <TimelineItem id="note-1" icon={<CircleCheck />} title="Order delivered" time={at(90)} />
      </Timeline>
    </div>
  ),
};
