import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "../Button/Button";
import { DescriptionList } from "../DescriptionList/DescriptionList";
import { Panel } from "../Panel/Panel";
import { BusyRegion } from "./BusyRegion";

/**
 * Keeps the previous content on screen, dimmed, while it refetches, and sets `aria-busy`. The
 * layout never changes. With `label`, a polite status announces the refresh.
 */
const meta: Meta<typeof BusyRegion> = {
  title: "Components/BusyRegion",
  component: BusyRegion,
  tags: ["autodocs"],
  argTypes: {
    busy: { control: "boolean" },
    label: { control: "text" },
    children: { control: false },
  },
};

export default meta;
type Story = StoryObj<typeof BusyRegion>;

const summary = (
  <DescriptionList
    columns={3}
    items={[
      { id: "visitors", term: "Visitors", description: "12,840" },
      { id: "orders", term: "Orders", description: "412" },
      { id: "region", term: "Region", description: "Region A" },
    ]}
  />
);

export const Idle: Story = {
  args: { busy: false, children: summary },
};

export const Busy: Story = {
  args: { busy: true, children: summary },
};

/** Toggle a refresh; the status text "Updating summary" is announced while busy. */
export const Refresh: Story = {
  render: function RefreshStory() {
    const [busy, setBusy] = useState(false);
    return (
      <div className="flex max-w-2xl flex-col items-start gap-3">
        <Button variant="secondary" size="sm" onClick={() => setBusy((current) => !current)}>
          {busy ? "Finish refresh" : "Start refresh"}
        </Button>
        <Panel padding="sm">
          <BusyRegion busy={busy} label="Updating summary">
            {summary}
          </BusyRegion>
        </Panel>
      </div>
    );
  },
};
