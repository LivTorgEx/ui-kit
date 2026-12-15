import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Badge } from "../Badge/Badge";
import { Button } from "../Button/Button";
import { CopyButton } from "../CopyButton/CopyButton";
import { DescriptionList } from "../DescriptionList/DescriptionList";
import { JsonView } from "../CodeBlock/JsonView";
import { Panel } from "../Panel/Panel";
import { Text } from "../Text/Text";
import { TextLink } from "../Link/TextLink";
import { CollapsibleSection } from "./CollapsibleSection";

/**
 * A titled section that opens and closes. The title is a button inside a heading; `actions`
 * stay outside it. Closed bodies are unmounted by default, so their content (and its requests)
 * runs only when open. With `id`, the section opens when the URL hash is `#<id>`.
 */
const meta: Meta<typeof CollapsibleSection> = {
  title: "Components/CollapsibleSection",
  component: CollapsibleSection,
  tags: ["autodocs"],
  argTypes: {
    variant: { control: "select", options: ["panel", "flush"] },
    headingLevel: { control: "select", options: [2, 3, 4] },
    defaultOpen: { control: "boolean" },
    unmountWhenClosed: { control: "boolean" },
    children: { control: false },
    open: { control: false },
    onOpenChange: { control: false },
  },
};

export default meta;
type Story = StoryObj<typeof CollapsibleSection>;

const record = {
  id: 1042,
  region: "Region A",
  items: [
    { sku: "A-17", quantity: 2 },
    { sku: "B-03", quantity: 1 },
  ],
  delivered: true,
};

export const Default: Story = {
  args: {
    title: "Raw data",
    description: "The record exactly as the server returned it.",
    children: <JsonView value={record} />,
  },
};

export const DefaultOpen: Story = {
  args: {
    title: "Details",
    defaultOpen: true,
    children: (
      <DescriptionList
        columns={2}
        items={[
          { id: "region", term: "Region", description: "Region A" },
          { id: "orders", term: "Orders", description: "412" },
        ]}
      />
    ),
  },
};

/** `meta` and `actions` sit beside the title, outside the toggle button. */
export const WithMetaAndActions: Story = {
  args: {
    title: "Technical details",
    meta: <Badge variant="neutral">3 fields</Badge>,
    actions: <CopyButton value={JSON.stringify(record)} label="Copy JSON" size="xs" />,
    children: <JsonView value={record} />,
  },
};

/** `flush` has no surface of its own, for sections inside a panel. */
export const Flush: Story = {
  render: () => (
    <Panel padding="sm">
      <CollapsibleSection variant="flush" title="Shipping">
        <Text variant="body-sm" tone="muted">
          Two boxes, 4.2 kg in total, sent with Carrier B.
        </Text>
      </CollapsibleSection>
      <CollapsibleSection variant="flush" title="Payment">
        <Text variant="body-sm" tone="muted">
          Paid by card on Dec 8.
        </Text>
      </CollapsibleSection>
    </Panel>
  ),
};

/** Controlled with `open` and `onOpenChange`. */
export const Controlled: Story = {
  render: function ControlledStory() {
    const [open, setOpen] = useState(false);
    return (
      <div className="flex flex-col items-start gap-3">
        <Button variant="secondary" size="sm" onClick={() => setOpen((current) => !current)}>
          {open ? "Close from outside" : "Open from outside"}
        </Button>
        <div className="w-full">
          <CollapsibleSection title="Notes" open={open} onOpenChange={setOpen}>
            <Text variant="body-sm">Weekend traffic doubles; plan stock for Saturday.</Text>
          </CollapsibleSection>
        </div>
      </div>
    );
  },
};

/** The link sets the hash to `#raw-data`, which opens the section. */
export const DeepLink: Story = {
  render: () => (
    <div className="flex flex-col items-start gap-3">
      <TextLink href="#raw-data">Open raw data</TextLink>
      <div className="w-full">
        <CollapsibleSection id="raw-data" title="Raw data">
          <JsonView value={record} />
        </CollapsibleSection>
      </div>
    </div>
  ),
};
