import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "../../components/Button/Button";
import { MascotStatus, type MascotStatusLine } from "./MascotStatus";

const meta: Meta<typeof MascotStatus> = {
  title: "Mascot/MascotStatus",
  component: MascotStatus,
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
type Story = StoryObj<typeof MascotStatus>;

const TOOL_LINES: readonly MascotStatusLine[] = [
  { id: "1", status: "done", text: "Read chart" },
  { id: "2", status: "done", text: "Read bars · HYPE-USDT 1h" },
  { id: "3", status: "running", text: "Draw trendline" },
];

/** A run: the label, "Step N", Stop, and in the open card the last three tool lines. */
export const Working: Story = {
  args: {
    state: "working",
    label: "Draw trendline · HYPE-USDT 1h",
    step: 4,
    lines: TOOL_LINES,
    onStop: () => undefined,
  },
};

/** One line, as the closed column shows it. */
export const OneLine: Story = {
  args: { ...Working.args, lines: [] },
};

/** A confirm card waits; then the confirmed action runs and Stop cannot stop it. */
export const States: Story = {
  render: () => (
    <>
      <MascotStatus state="waiting" label="Waiting for your confirm" step={2} lines={[]} />
      <MascotStatus
        state="executing"
        label="Running · Close position"
        step={3}
        lines={[]}
        onStop={() => undefined}
        stopDisabled
      />
      <MascotStatus state="reconnecting" label="Reconnecting…" step={null} lines={[]} />
    </>
  ),
};

interface StoryStop {
  hint: string;
}

const STOPS: readonly StoryStop[] = [
  { hint: "Paste the API key from your exchange" },
  { hint: "Paste the API secret" },
  { hint: "Type the passphrase only if your exchange gave you one" },
];

/**
 * A tour over secret fields: their stops show only the ring on the page, so the hint and Back,
 * Next and End show in the status (`actions`).
 */
export const TourControls: Story = {
  render: function TourControlsStory() {
    const [index, setIndex] = useState<number | null>(0);
    if (index === null) {
      return (
        <Button type="button" variant="secondary" size="xs" onClick={() => setIndex(0)}>
          Start the tour again
        </Button>
      );
    }
    const last = index === STOPS.length - 1;
    return (
      <MascotStatus
        state="working"
        label={`${index + 1}/${STOPS.length} · ${STOPS[index].hint}`}
        step={null}
        lines={[]}
        onStop={() => setIndex(null)}
        actions={
          <>
            <Button type="button" variant="ghost" size="2xs" onClick={() => setIndex(null)}>
              End
            </Button>
            {index > 0 ? (
              <Button
                type="button"
                variant="secondary"
                size="2xs"
                onClick={() => setIndex(index - 1)}
              >
                Back
              </Button>
            ) : null}
            <Button
              type="button"
              variant="primary"
              size="2xs"
              onClick={() => setIndex(last ? null : index + 1)}
            >
              {last ? "Done" : "Next"}
            </Button>
          </>
        }
      />
    );
  },
};
