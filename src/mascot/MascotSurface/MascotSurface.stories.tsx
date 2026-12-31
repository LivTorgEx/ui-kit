import { useEffect, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { X } from "lucide-react";
import { Button } from "../../components/Button/Button";
import { Text } from "../../components/Text/Text";
import { MascotSurface } from "./MascotSurface";

const meta: Meta<typeof MascotSurface> = {
  title: "Mascot/MascotSurface",
  component: MascotSurface,
  tags: ["autodocs"],
  decorators: [
    (Story) => (
      <div className="flex max-w-[22.5rem] flex-col gap-2">
        <Story />
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof MascotSurface>;

const ANSWER =
  "Support at 31.20 holds on the 1h chart; the next leg targets 33.80 while the hourly close stays above 31.20. Below 30.40 the setup is void. I weigh the bull case at 55%, the range at 30% and the bear case at 15%. This is my reading, not advice.";

/** The tones of the column's surfaces: a stripe on the left edge in the toast palette. */
export const Tones: Story = {
  render: () => (
    <>
      <MascotSurface label="Plain">
        <Text variant="body-sm">Plain: the composer card and the quick actions.</Text>
      </MascotSurface>
      <MascotSurface tone="assistant" label="Answer">
        <Text variant="body-sm">Assistant: the answer bubble.</Text>
      </MascotSurface>
      <MascotSurface tone="info" label="Notice">
        <Text variant="body-sm">Info: a release note.</Text>
      </MascotSurface>
      <MascotSurface tone="warning" label="Notice">
        <Text variant="body-sm">Warning: maintenance tonight at 02:00 UTC.</Text>
      </MascotSurface>
      <MascotSurface tone="error" label="Notice" alert>
        <Text variant="body-sm">Error: the assistant is unavailable.</Text>
      </MascotSurface>
    </>
  ),
};

/**
 * The answer bubble: the question in the header with Dismiss, the body clamped to 3 lines while
 * the text streams in (it stays at the end, with the caret), and "Show full answer" once it holds
 * more than it shows.
 */
export const StreamingBubble: Story = {
  render: function StreamingBubbleStory() {
    const [length, setLength] = useState(0);
    const [clamped, setClamped] = useState(false);
    const [lines, setLines] = useState<3 | 8>(3);
    const streaming = length < ANSWER.length;
    useEffect(() => {
      if (!streaming) return;
      const timer = window.setTimeout(() => setLength(Math.min(ANSWER.length, length + 6)), 60);
      return () => window.clearTimeout(timer);
    }, [length, streaming]);
    return (
      <>
        <MascotSurface
          tone="assistant"
          label="Answer"
          lines={lines}
          streaming={streaming}
          onOverflowChange={setClamped}
          header={
            <>
              <Text as="span" variant="caption" tone="muted" truncate className="min-w-0 flex-1">
                You: Draw a forecast for HYPE 1h
              </Text>
              <Button type="button" variant="icon-ghost" size="2xs" aria-label="Dismiss">
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </Button>
            </>
          }
          footer={
            <Button type="button" variant="ghost" size="xs" onClick={() => setLines(8)}>
              {clamped ? "Show full answer" : "Open chat"}
            </Button>
          }
        >
          {ANSWER.slice(0, length)}
        </MascotSurface>
        <div className="flex gap-2">
          <Button type="button" variant="secondary" size="xs" onClick={() => setLength(0)}>
            Stream again
          </Button>
          <Button
            type="button"
            variant="secondary"
            size="xs"
            onClick={() => setLines(lines === 3 ? 8 : 3)}
          >
            {lines === 3 ? "8 lines" : "3 lines"}
          </Button>
        </div>
      </>
    );
  },
};
