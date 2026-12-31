import { useState, type CSSProperties } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { History, Maximize2, Plus, X } from "lucide-react";
import { ActionConfirmCard } from "../../components/ActionConfirmCard/ActionConfirmCard";
import { AssistantLayer } from "../../components/AssistantLayer/AssistantLayer";
import { Button } from "../../components/Button/Button";
import { ChatComposer } from "../../components/ChatComposer/ChatComposer";
import { ChatMessage } from "../../components/ChatMessage/ChatMessage";
import { ChatThread } from "../../components/ChatThread/ChatThread";
import { Input } from "../../components/Input/Input";
import { Spotlight } from "../../components/Spotlight/Spotlight";
import { Text } from "../../components/Text/Text";
import { MascotHome } from "../MascotHome";
import { MascotProvider } from "../MascotProvider";
import { MascotStage } from "../MascotStage";
import type { MascotLabels } from "../engine/types";
import { MascotStatus } from "../MascotStatus/MascotStatus";
import { MascotSurface } from "../MascotSurface/MascotSurface";
import { MascotColumn } from "./MascotColumn";

const LABELS: MascotLabels = {
  speech: "Assistant",
  alert: "Alert",
  thought: "Analyzing",
  thinking: "Analyzing the market",
  standby: "Standby",
  standbyLine: "Standby",
  secretRefused: "That field is secret. I never touch it.",
};

const NO_OP = (): void => undefined;

const ANSWER =
  "Support at 31.20 holds on the 1h chart; the next leg targets 33.80 while the hourly close stays above 31.20. Below 30.40 the setup is void. I weigh the bull case at 55%, the range at 30% and the bear case at 15%. This is my reading, not advice.";

/** Where the story's home button sits: the column grows away from it. */
interface StoryCorner {
  id: string;
  label: string;
  style: CSSProperties;
}

const CORNERS: readonly StoryCorner[] = [
  { id: "bottom-left", label: "Bottom left", style: { left: 16, bottom: 16 } },
  { id: "top-right", label: "Top right", style: { right: 16, top: 72 } },
  { id: "bottom-right", label: "Bottom right", style: { right: 16, bottom: 16 } },
];

const meta: Meta<typeof MascotColumn> = {
  title: "Mascot/MascotColumn",
  component: MascotColumn,
  tags: ["autodocs"],
  parameters: { layout: "fullscreen" },
};

export default meta;
type Story = StoryObj<typeof MascotColumn>;

/**
 * The column beside the home button: the composer card, the run status with its tool lines and
 * the 8-line answer bubble. Move the home to another corner: the column goes right or left of
 * it and grows away from it. The home button opens and closes the card; Escape inside the
 * column closes it.
 */
export const Card: Story = {
  render: function CardStory() {
    const [corner, setCorner] = useState<StoryCorner>(CORNERS[0]);
    const [open, setOpen] = useState(true);
    const [clamped, setClamped] = useState(false);
    const [running, setRunning] = useState(true);
    return (
      <MascotProvider
        state="idle"
        labels={LABELS}
        restSpot={null}
        hidden
        onRestSpotChange={NO_OP}
        onEvent={NO_OP}
      >
        <div className="relative h-[680px] p-4">
          <div className="flex flex-wrap gap-2">
            {CORNERS.map((option) => (
              <Button
                key={option.id}
                type="button"
                variant="secondary"
                size="xs"
                pressed={option.id === corner.id}
                onClick={() => setCorner(option)}
              >
                {option.label}
              </Button>
            ))}
            <Button
              type="button"
              variant="secondary"
              size="xs"
              pressed={running}
              onClick={() => setRunning(!running)}
            >
              Run status
            </Button>
          </div>
          <div className="fixed" style={corner.style}>
            <MascotHome
              size="rail"
              badge={null}
              ariaLabel="Assistant"
              showIcon
              expanded={open}
              controls="story-column"
              onActivate={() => setOpen(!open)}
              onMenu={NO_OP}
            />
          </div>
        </div>
        <AssistantLayer>
          <MascotStage
            mascot={null}
            onActivate={() => setOpen(!open)}
            onMenu={NO_OP}
            onDragEnd={NO_OP}
          />
          <MascotColumn
            id="story-column"
            label="Assistant"
            size="default"
            edge="anchor"
            composer={
              open ? (
                <MascotSurface
                  label="Ask the assistant"
                  header={
                    <>
                      <Text
                        as="span"
                        variant="caption"
                        tone="muted"
                        truncate
                        className="min-w-0 flex-1"
                      >
                        Sees: Trade · HYPE-USDT · Localhost
                      </Text>
                      <Button type="button" variant="icon-ghost" size="2xs" aria-label="History">
                        <History className="h-3.5 w-3.5" aria-hidden="true" />
                      </Button>
                      <Button type="button" variant="icon-ghost" size="2xs" aria-label="New chat">
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      </Button>
                      <Button type="button" variant="icon-ghost" size="2xs" aria-label="Open chat">
                        <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </Button>
                      <Button
                        type="button"
                        variant="icon-ghost"
                        size="2xs"
                        aria-label="Close"
                        onClick={() => setOpen(false)}
                      >
                        <X className="h-3.5 w-3.5" aria-hidden="true" />
                      </Button>
                    </>
                  }
                >
                  <ChatComposer
                    divider={false}
                    placeholder="Ask the assistant…"
                    busy={running}
                    onStop={() => setRunning(false)}
                    onSubmit={() => setRunning(true)}
                  />
                </MascotSurface>
              ) : undefined
            }
            status={
              running ? (
                <MascotStatus
                  state="working"
                  label="Draw trendline · HYPE-USDT 1h"
                  step={4}
                  lines={
                    open
                      ? [
                          { id: "1", status: "done", text: "Read chart" },
                          { id: "2", status: "done", text: "Read bars · HYPE-USDT 1h" },
                          { id: "3", status: "running", text: "Draw trendline" },
                        ]
                      : []
                  }
                  onStop={() => setRunning(false)}
                />
              ) : undefined
            }
            answer={
              <MascotSurface
                tone="assistant"
                label="Answer"
                lines={open ? 8 : 3}
                streaming={running}
                onOverflowChange={setClamped}
                header={
                  <Text
                    as="span"
                    variant="caption"
                    tone="muted"
                    truncate
                    className="min-w-0 flex-1"
                  >
                    You: Draw a forecast for HYPE 1h
                  </Text>
                }
                footer={
                  <Button type="button" variant="ghost" size="xs">
                    {clamped ? "Show full answer" : "Open chat"}
                  </Button>
                }
              >
                {ANSWER}
              </MascotSurface>
            }
            announcement={null}
            onEscape={() => setOpen(false)}
          />
        </AssistantLayer>
      </MascotProvider>
    );
  },
};

/**
 * A confirm card waits, nearest the mascot after the composer, armed after 500 ms. Make the
 * window short: the answer gives way first, and the confirm alone scrolls inside when it and the
 * composer are taller than the room.
 */
export const Confirm: Story = {
  render: function ConfirmStory() {
    const [status, setStatus] = useState<"pending" | "confirmed" | "rejected">("pending");
    return (
      <MascotProvider
        state="idle"
        labels={LABELS}
        restSpot={null}
        hidden
        onRestSpotChange={NO_OP}
        onEvent={NO_OP}
      >
        <div className="relative h-[680px] p-4">
          <div className="fixed" style={CORNERS[0].style}>
            <MascotHome
              size="rail"
              badge={{ count: 1, attention: status === "pending" }}
              ariaLabel="Assistant, 1 new"
              showIcon
              expanded={false}
              controls="story-confirm-column"
              onActivate={NO_OP}
              onMenu={NO_OP}
            />
          </div>
        </div>
        <AssistantLayer>
          <MascotStage mascot={null} onActivate={NO_OP} onMenu={NO_OP} onDragEnd={NO_OP} />
          <MascotColumn
            id="story-confirm-column"
            label="Assistant"
            size="default"
            edge="anchor"
            confirm={
              <ActionConfirmCard
                key="close-hype"
                intent="danger"
                title="Close HYPE-USDT long?"
                summary="Closes the whole position at market."
                details={[
                  { id: "account", term: "Account", description: "Localhost" },
                  { id: "size", term: "Size", description: "2.0 HYPE" },
                ]}
                expiresAt={new Date(Date.now() + 5 * 60_000)}
                armDelayMs={500}
                status={status}
                onConfirm={() => setStatus("confirmed")}
                onReject={() => setStatus("rejected")}
              />
            }
            status={
              <MascotStatus
                state="waiting"
                label="Waiting for your confirm"
                step={2}
                lines={[]}
                onStop={NO_OP}
              />
            }
            answer={
              <MascotSurface
                tone="assistant"
                label="Answer"
                lines={3}
                header={
                  <Text as="span" variant="caption" tone="muted" truncate>
                    You: Close my HYPE long
                  </Text>
                }
              >
                Your HYPE-USDT long of 2.0 is 3.40 USDT in profit. Confirm the card to close it.
              </MascotSurface>
            }
            announcement={{ id: "confirm", text: "Confirm needed: Close HYPE-USDT long?" }}
            onEscape={NO_OP}
          />
        </AssistantLayer>
      </MascotProvider>
    );
  },
};

/**
 * "Open chat": the 560px chat card with the full thread, above the composer. It opens at the
 * top of the last answer (`startAt="last-message"`); "Jump to latest" leads to the end.
 */
export const ChatCard: Story = {
  render: function ChatCardStory() {
    return (
      <MascotProvider
        state="idle"
        labels={LABELS}
        restSpot={null}
        hidden
        onRestSpotChange={NO_OP}
        onEvent={NO_OP}
      >
        <div className="relative h-[680px] p-4">
          <div className="fixed" style={CORNERS[0].style}>
            <MascotHome
              size="rail"
              badge={null}
              ariaLabel="Assistant"
              showIcon
              expanded
              controls="story-chat-column"
              onActivate={NO_OP}
              onMenu={NO_OP}
            />
          </div>
        </div>
        <AssistantLayer>
          <MascotStage mascot={null} onActivate={NO_OP} onMenu={NO_OP} onDragEnd={NO_OP} />
          <MascotColumn
            id="story-chat-column"
            label="Assistant"
            size="chat"
            edge="anchor"
            composer={
              <MascotSurface label="Ask the assistant">
                <ChatComposer divider={false} placeholder="Ask a follow-up…" onSubmit={NO_OP} />
              </MascotSurface>
            }
            answer={
              <MascotSurface
                fill
                label="Forecast HYPE 1h"
                header={
                  <Text as="span" variant="caption" weight="semibold" truncate>
                    Forecast HYPE 1h
                  </Text>
                }
              >
                <ChatThread startAt="last-message">
                  <ChatMessage role="user" author="You">
                    Where is support on HYPE 1h?
                  </ChatMessage>
                  <ChatMessage role="assistant" author="Assistant">
                    {ANSWER}
                  </ChatMessage>
                  <ChatMessage role="user" author="You">
                    And on the 4h chart?
                  </ChatMessage>
                  <ChatMessage role="assistant" author="Assistant">
                    {ANSWER}
                  </ChatMessage>
                  <ChatMessage role="user" author="You">
                    Draw a forecast for HYPE 1h
                  </ChatMessage>
                  <ChatMessage role="tool" toolName="list_chart_state" toolStatus="done" />
                  <ChatMessage role="tool" toolName="chart_draw" toolStatus="done" />
                  <ChatMessage role="assistant" author="Assistant">
                    {`${ANSWER} ${ANSWER}`}
                  </ChatMessage>
                </ChatThread>
              </MascotSurface>
            }
            announcement={null}
            onEscape={NO_OP}
          />
        </AssistantLayer>
      </MascotProvider>
    );
  },
};

/**
 * A guide step frames a field right beside the home: the column keeps clear of the ring and
 * the hint and moves to the other growth direction or the edge away from them.
 */
export const AvoidsSpotlight: Story = {
  render: function AvoidsSpotlightStory() {
    const [field, setField] = useState<HTMLElement | null>(null);
    const [pointing, setPointing] = useState(true);
    return (
      <MascotProvider
        state="idle"
        labels={LABELS}
        restSpot={null}
        hidden
        onRestSpotChange={NO_OP}
        onEvent={NO_OP}
      >
        <div className="relative h-[680px] p-4">
          <Button
            type="button"
            variant="secondary"
            size="xs"
            pressed={pointing}
            onClick={() => setPointing(!pointing)}
          >
            Point at the field
          </Button>
          <div ref={setField} className="fixed w-64" style={{ left: 96, bottom: 120 }}>
            <Input label="Key name" placeholder="Main account" />
          </div>
          <div className="fixed" style={CORNERS[0].style}>
            <MascotHome
              size="rail"
              badge={null}
              ariaLabel="Assistant"
              showIcon
              expanded
              controls="story-avoid-column"
              onActivate={NO_OP}
              onMenu={NO_OP}
            />
          </div>
        </div>
        <AssistantLayer>
          <MascotStage mascot={null} onActivate={NO_OP} onMenu={NO_OP} onDragEnd={NO_OP} />
          <Spotlight
            target={pointing ? field : null}
            step="Step 2 of 4"
            hint="Name the key so you can tell your accounts apart."
            onNext={() => setPointing(false)}
          />
          <MascotColumn
            id="story-avoid-column"
            label="Assistant"
            size="default"
            edge="anchor"
            status={
              <MascotStatus
                state="working"
                label="Guide · Add API key · step 2"
                step={null}
                lines={[]}
                onStop={() => setPointing(false)}
              />
            }
            answer={
              <MascotSurface
                tone="assistant"
                label="Answer"
                lines={3}
                header={
                  <Text as="span" variant="caption" tone="muted" truncate>
                    You: Add my API key
                  </Text>
                }
              >
                Type a name for the key first; I point at each field in turn.
              </MascotSurface>
            }
            announcement={null}
            onEscape={NO_OP}
          />
        </AssistantLayer>
      </MascotProvider>
    );
  },
};
