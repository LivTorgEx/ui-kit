import { useEffect, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Badge } from "../Badge/Badge";
import { Button } from "../Button/Button";
import type { DescriptionListItem } from "../DescriptionList/DescriptionList";
import { ThemePair } from "../../stories/ThemePair";
import { ActionConfirmCard, type ActionConfirmCardStatus } from "./ActionConfirmCard";

const storyStart = Date.now();

const closeDetails: readonly DescriptionListItem[] = [
  { id: "market", term: "Market", description: "BTC-USDT perp · OKX" },
  { id: "side", term: "Side", description: <Badge variant="long">Long</Badge> },
  { id: "size", term: "Size", description: "0.015 BTC (all)" },
  { id: "price", term: "Price", description: "Market · ≈ 65,037.0" },
  { id: "pnl", term: "Est. PnL", description: "+12.40 USDT" },
];

const orderDetails: readonly DescriptionListItem[] = [
  { id: "market", term: "Market", description: "ETH-USDT perp · OKX" },
  { id: "type", term: "Order", description: "Take profit · limit" },
  { id: "price", term: "Price", description: "3,050.00" },
  { id: "size", term: "Size", description: "0.40 ETH (reduce only)" },
];

const meta: Meta<typeof ActionConfirmCard> = {
  title: "Components/ActionConfirmCard",
  component: ActionConfirmCard,
  tags: ["autodocs"],
  decorators: [
    (Story) => (
      <div className="max-w-sm">
        <Story />
      </div>
    ),
  ],
  args: {
    title: "Close BTC-USDT position?",
    summary: "The assistant wants to close your whole long at market price.",
    details: closeDetails,
    intent: "danger",
    onConfirm: () => undefined,
    onReject: () => undefined,
  },
  argTypes: {
    status: {
      control: "select",
      options: [
        "pending",
        "confirming",
        "rejecting",
        "confirmed",
        "rejected",
        "expired",
        "failed",
        "unknown",
        "cancelled",
      ],
    },
    intent: { control: "select", options: ["default", "danger"] },
  },
};

export default meta;
type Story = StoryObj<typeof ActionConfirmCard>;

/** A risky action waiting for the user. */
export const Danger: Story = {};

/** A regular action: emerald accent and Confirm. */
export const Default: Story = {
  args: {
    title: "Place a take profit on ETH-USDT?",
    summary: "A reduce-only limit order that closes your short at 3,050.",
    details: orderDetails,
    intent: "default",
  },
};

/** The time left counts down while the card waits; at zero it shows Expired. */
export const WithExpiry: Story = {
  render: function WithExpiryStory(args) {
    const [expiresAt, setExpiresAt] = useState(() => new Date(Date.now() + 45_000));
    const [status, setStatus] = useState<ActionConfirmCardStatus>("pending");
    return (
      <div className="flex flex-col gap-3">
        <ActionConfirmCard
          {...args}
          expiresAt={expiresAt}
          status={status}
          onExpire={() => setStatus("expired")}
          onConfirm={() => setStatus("confirmed")}
          onReject={() => setStatus("rejected")}
        />
        <div>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => {
              setExpiresAt(new Date(Date.now() + 15_000));
              setStatus("pending");
            }}
          >
            Ask again (15 s)
          </Button>
        </div>
      </div>
    );
  },
};

/** Further out than an hour the expiry is relative time. */
export const LongExpiry: Story = {
  args: { expiresAt: new Date(storyStart + 3 * 60 * 60 * 1000), intent: "default" },
};

export const Confirming: Story = { args: { status: "confirming" } };

export const Confirmed: Story = {
  args: { status: "confirmed", message: "Closed at 65,041.2 · order 7782101" },
};

export const Rejected: Story = { args: { status: "rejected" } };

export const Expired: Story = { args: { status: "expired" } };

export const Failed: Story = {
  args: { status: "failed", message: "The exchange rejected the order: position already closed." },
};

/** The page that ran the action closed before it answered: check before trying again. */
export const Unknown: Story = {
  args: {
    status: "unknown",
    message: "The page that ran it closed. Check Positions before you try again.",
  },
};

/** The request was stopped before the user answered. */
export const Cancelled: Story = { args: { status: "cancelled" } };

/** Both buttons stay disabled for 1.5 s after the card shows (the apps use 500 ms). */
export const ArmDelay: Story = {
  render: function ArmDelayStory(args) {
    const [shown, setShown] = useState(0);
    return (
      <div className="flex flex-col gap-3">
        <ActionConfirmCard key={shown} {...args} armDelayMs={1500} />
        <div>
          <Button type="button" variant="secondary" size="sm" onClick={() => setShown(shown + 1)}>
            Show again
          </Button>
        </div>
      </div>
    );
  },
};

/** A preview below the details; Confirm stays disabled until it has loaded. */
export const WithPreview: Story = {
  render: function WithPreviewStory(args) {
    const [loaded, setLoaded] = useState(false);
    useEffect(() => {
      if (loaded) return;
      const timer = window.setTimeout(() => setLoaded(true), 1500);
      return () => window.clearTimeout(timer);
    }, [loaded]);
    return (
      <div className="flex flex-col gap-3">
        <ActionConfirmCard
          {...args}
          intent="default"
          title="Run the grid rebuild on BTC-USDT?"
          summary="The bot cancels its open grid orders and places a new grid around the price."
          details={orderDetails}
          preview={
            loaded ? (
              <Badge variant="neutral">12 orders cancelled · 12 placed</Badge>
            ) : (
              <Badge variant="neutral">Loading the preview…</Badge>
            )
          }
          confirmDisabled={!loaded}
        />
        <div>
          <Button type="button" variant="secondary" size="sm" onClick={() => setLoaded(false)}>
            Load again
          </Button>
        </div>
      </div>
    );
  },
};

/** Confirm sends for a second, then succeeds; Reject sends, then rejects. */
export const Interactive: Story = {
  render: function InteractiveStory(args) {
    const [status, setStatus] = useState<ActionConfirmCardStatus>("pending");
    useEffect(() => {
      if (status !== "confirming" && status !== "rejecting") return;
      const next = status === "confirming" ? "confirmed" : "rejected";
      const timer = window.setTimeout(() => setStatus(next), 1000);
      return () => window.clearTimeout(timer);
    }, [status]);
    return (
      <div className="flex flex-col gap-3">
        <ActionConfirmCard
          {...args}
          status={status}
          message={status === "confirmed" ? "Closed at 65,041.2" : undefined}
          onConfirm={() => setStatus("confirming")}
          onReject={() => setStatus("rejecting")}
        />
        <div>
          <Button type="button" variant="secondary" size="sm" onClick={() => setStatus("pending")}>
            Reset
          </Button>
        </div>
      </div>
    );
  },
};

export const Themes: Story = {
  render: (args) => (
    <ThemePair layout="stacked">
      <ActionConfirmCard {...args} />
      <ActionConfirmCard
        {...args}
        intent="default"
        status="confirmed"
        message="Closed at 65,041.2"
      />
    </ThemePair>
  ),
};
