import { useEffect, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { ChevronDown, Paperclip } from "lucide-react";
import { ActionMenu } from "../ActionMenu/ActionMenu";
import { Button } from "../Button/Button";
import { Text } from "../Text/Text";
import { ChatComposer } from "./ChatComposer";

const models = [
  { id: "fast", label: "Fast" },
  { id: "balanced", label: "Balanced" },
  { id: "deep", label: "Deep analysis" },
] as const;

const meta: Meta<typeof ChatComposer> = {
  title: "Components/ChatComposer",
  component: ChatComposer,
  tags: ["autodocs"],
  decorators: [
    (Story) => (
      <div className="max-w-md border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-950">
        <Story />
      </div>
    ),
  ],
  args: {
    placeholder: "Ask about your positions, orders or the market…",
    onSubmit: () => undefined,
  },
  argTypes: {
    busy: { control: "boolean" },
    disabled: { control: "boolean" },
    maxLength: { control: "number" },
    minRows: { control: "number" },
    maxRows: { control: "number" },
    divider: { control: "boolean" },
  },
};

export default meta;
type Story = StoryObj<typeof ChatComposer>;

/** Uncontrolled: Enter sends and clears the field, Shift+Enter adds a line. */
export const Default: Story = {
  render: function DefaultStory(args) {
    const [sent, setSent] = useState<readonly string[]>([]);
    return (
      <>
        <ChatComposer {...args} onSubmit={(text) => setSent((current) => [...current, text])} />
        {sent.length > 0 ? (
          <div className="flex flex-col gap-1 px-3 pb-3">
            {sent.map((text, index) => (
              <Text key={index} variant="caption" tone="muted">
                Sent: {text}
              </Text>
            ))}
          </div>
        ) : null}
      </>
    );
  },
};

/** While an answer streams, Send becomes Stop; here the answer "ends" after 4 seconds. */
export const BusyWithStop: Story = {
  render: function BusyStory(args) {
    const [busy, setBusy] = useState(false);
    useEffect(() => {
      if (!busy) return;
      const timer = window.setTimeout(() => setBusy(false), 4000);
      return () => window.clearTimeout(timer);
    }, [busy]);
    return (
      <ChatComposer
        {...args}
        busy={busy}
        onSubmit={() => setBusy(true)}
        onStop={() => setBusy(false)}
      />
    );
  },
};

/** Busy without `onStop`: Send shows its loading state. */
export const BusyWithoutStop: Story = {
  args: { busy: true, defaultValue: "Close half of my BTC long" },
};

/** `leading` and `trailing` slots: a model menu and an attach button. */
export const WithSlots: Story = {
  render: function SlotsStory(args) {
    const [model, setModel] = useState<(typeof models)[number]["id"]>("balanced");
    const current = models.find((entry) => entry.id === model) ?? models[1];
    return (
      <ChatComposer
        {...args}
        leading={
          <ActionMenu
            label="Model"
            align="start"
            side="top"
            items={[
              { kind: "label", id: "label", label: "Model" },
              ...models.map((entry) => ({
                kind: "radio" as const,
                id: entry.id,
                label: entry.label,
                checked: entry.id === model,
                onSelect: () => setModel(entry.id),
              })),
            ]}
            renderTrigger={() => (
              <Button type="button" variant="ghost" size="xs" className="gap-1">
                {current.label}
                <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
              </Button>
            )}
          />
        }
        trailing={
          <Button
            type="button"
            variant="icon-ghost"
            size="sm"
            aria-label="Attach a chart"
            title="Attach a chart"
          >
            <Paperclip className="h-4 w-4" aria-hidden="true" />
          </Button>
        }
      />
    );
  },
};

/** The count shows from 80% of `maxLength` and turns rose at the limit. */
export const MaxLength: Story = {
  args: {
    maxLength: 120,
    defaultValue:
      "Set a take profit on my ETH short at 3,050 and move the stop loss to break-even once",
  },
};

/** Controlled: the app owns the text and clears it in `onSubmit`. */
export const Controlled: Story = {
  render: function ControlledStory(args) {
    const [value, setValue] = useState("Show my open orders on BTC-USDT");
    const [last, setLast] = useState("");
    return (
      <>
        <ChatComposer
          {...args}
          value={value}
          onChange={setValue}
          onSubmit={(text) => {
            setLast(text);
            setValue("");
          }}
        />
        <div className="px-3 pb-3">
          <Text variant="caption" tone="muted">
            Value: {value === "" ? "(empty)" : value} · Last sent: {last === "" ? "—" : last}
          </Text>
        </div>
      </>
    );
  },
};

export const Disabled: Story = {
  args: { disabled: true, placeholder: "Connect an account to chat" },
};
