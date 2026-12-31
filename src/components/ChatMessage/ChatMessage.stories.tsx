import { useEffect, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Bot, ThumbsDown, ThumbsUp } from "lucide-react";
import { Avatar } from "../Avatar/Avatar";
import { Button } from "../Button/Button";
import { CopyButton } from "../CopyButton/CopyButton";
import { ThemePair } from "../../stories/ThemePair";
import { ChatMessage } from "./ChatMessage";

const storyStart = Date.now();
const minutesAgo = (minutes: number) => new Date(storyStart - minutes * 60_000);

const answer =
  "BTC-USDT is up 2.4% today at 65,037.0. Your long of 0.015 BTC is 12.40 USDT in profit; the liquidation price is 51,240.";

const assistantAvatar = (
  <Avatar size="sm" variant="primary">
    <Bot className="h-4 w-4" aria-hidden="true" />
  </Avatar>
);

const meta: Meta<typeof ChatMessage> = {
  title: "Components/ChatMessage",
  component: ChatMessage,
  tags: ["autodocs"],
  decorators: [
    (Story) => (
      <div className="flex max-w-md flex-col gap-4">
        <Story />
      </div>
    ),
  ],
  argTypes: {
    role: { control: "select", options: ["user", "assistant", "system"] },
    streaming: { control: "boolean" },
  },
};

export default meta;
type Story = StoryObj<typeof ChatMessage>;

export const Assistant: Story = {
  args: {
    role: "assistant",
    author: "Assistant",
    avatar: assistantAvatar,
    time: minutesAgo(2),
    children: answer,
  },
};

export const User: Story = {
  args: {
    role: "user",
    author: "You",
    time: minutesAgo(3),
    children: "How is my BTC position doing?\nAnd what is the funding rate?",
  },
};

export const System: Story = {
  args: {
    role: "system",
    time: minutesAgo(30),
    children: "Connected to your OKX demo account",
  },
};

/** A tool call while it runs, after it ran, and when it failed, with details as children. */
export const ToolCalls: Story = {
  render: () => (
    <>
      <ChatMessage role="tool" toolName="get_positions" toolStatus="running" />
      <ChatMessage role="tool" toolName="get_funding_rate" toolStatus="done">
        BTC-USDT-SWAP · +0.010% · next in 2h 14m
      </ChatMessage>
      <ChatMessage role="tool" toolName="place_order" toolStatus="failed">
        Insufficient margin for 0.05 BTC at 10x
      </ChatMessage>
    </>
  ),
};

/** Typing dots before the first text arrives, then a caret while the rest streams. */
export const Streaming: Story = {
  render: function StreamingStory() {
    const [length, setLength] = useState(0);
    useEffect(() => {
      const timer = window.setInterval(() => {
        setLength((current) => (current >= answer.length + 40 ? 0 : current + 3));
      }, 60);
      return () => window.clearInterval(timer);
    }, []);
    // A short pause before the text starts shows the typing dots.
    const shown = answer.slice(0, Math.max(0, length - 20));
    return (
      <ChatMessage
        role="assistant"
        author="Assistant"
        avatar={assistantAvatar}
        streaming={shown.length < answer.length}
      >
        {shown}
      </ChatMessage>
    );
  },
};

/** An answer that failed, with Retry. */
export const WithError: Story = {
  render: function ErrorStory() {
    const [attempts, setAttempts] = useState(1);
    return (
      <ChatMessage
        role="assistant"
        author="Assistant"
        avatar={assistantAvatar}
        time={minutesAgo(1)}
        error={`The market data service did not answer (attempt ${attempts}).`}
        onRetry={() => setAttempts((current) => current + 1)}
      />
    );
  },
};

/** The actions slot: copy the answer, rate it. */
export const WithActions: Story = {
  args: {
    role: "assistant",
    author: "Assistant",
    avatar: assistantAvatar,
    time: minutesAgo(1),
    children: answer,
    actions: (
      <>
        <CopyButton value={answer} label="Copy answer" />
        <Button type="button" variant="icon-ghost" size="2xs" aria-label="Good answer">
          <ThumbsUp className="h-3.5 w-3.5" aria-hidden="true" />
        </Button>
        <Button type="button" variant="icon-ghost" size="2xs" aria-label="Bad answer">
          <ThumbsDown className="h-3.5 w-3.5" aria-hidden="true" />
        </Button>
      </>
    ),
  },
};

export const Themes: Story = {
  render: () => (
    <ThemePair layout="stacked">
      <ChatMessage role="user" author="You" time={minutesAgo(3)}>
        Close half of my BTC long.
      </ChatMessage>
      <ChatMessage role="tool" toolName="get_positions" toolStatus="done" />
      <ChatMessage
        role="assistant"
        author="Assistant"
        avatar={assistantAvatar}
        time={minutesAgo(2)}
      >
        {answer}
      </ChatMessage>
      <ChatMessage
        role="assistant"
        author="Assistant"
        avatar={assistantAvatar}
        error="Request timed out."
      />
    </ThemePair>
  ),
};
