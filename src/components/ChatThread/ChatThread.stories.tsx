import { useEffect, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Bot } from "lucide-react";
import { Avatar } from "../Avatar/Avatar";
import { Button } from "../Button/Button";
import { ChatMessage } from "../ChatMessage/ChatMessage";
import { Text } from "../Text/Text";
import { ChatThread } from "./ChatThread";

const storyStart = Date.now();
const minutesAgo = (minutes: number) => new Date(storyStart - minutes * 60_000);

interface DemoMessage {
  id: number;
  role: "user" | "assistant";
  text: string;
  streaming?: boolean;
}

const assistantAvatar = (
  <Avatar size="sm" variant="primary">
    <Bot className="h-4 w-4" aria-hidden="true" />
  </Avatar>
);

const answers = [
  "BTC-USDT funding is +0.010% for the next interval; longs pay shorts.",
  "Your ETH-USDT short is 3.10 USDT in loss. The stop loss sits at 3,412.5.",
  "Open interest on SOL-USDT rose 6% in the last hour while the price held flat.",
  "The grid bot on BTC-USDT filled 4 buy orders and 3 sell orders since 09:00 UTC.",
  "Your account margin ratio is 18%; there is room for 2 more positions at this size.",
];

/** `LiveFeed` keeps the newest messages only, so a story left open does not grow without end. */
const FEED_LIMIT = 30;

const meta: Meta<typeof ChatThread> = {
  title: "Components/ChatThread",
  component: ChatThread,
  tags: ["autodocs"],
  decorators: [
    (Story) => (
      <div className="flex h-[460px] max-w-md flex-col border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-950">
        <Story />
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof ChatThread>;

export const Default: Story = {
  render: (args) => (
    <ChatThread {...args}>
      <ChatMessage role="system" time={minutesAgo(30)}>
        Connected to your OKX demo account
      </ChatMessage>
      <ChatMessage role="user" author="You" time={minutesAgo(12)}>
        How is my BTC position doing?
      </ChatMessage>
      <ChatMessage role="tool" toolName="get_positions" toolStatus="done" />
      <ChatMessage
        role="assistant"
        author="Assistant"
        avatar={assistantAvatar}
        time={minutesAgo(11)}
      >
        Your long of 0.015 BTC on BTC-USDT perp is 12.40 USDT in profit (+2.1%). The entry was
        64,210.5 and the mark price is 65,037.0; liquidation is at 51,240.
      </ChatMessage>
      <ChatMessage role="user" author="You" time={minutesAgo(10)}>
        And the ETH short?
      </ChatMessage>
      <ChatMessage
        role="assistant"
        author="Assistant"
        avatar={assistantAvatar}
        time={minutesAgo(9)}
      >
        {answers[1]}
      </ChatMessage>
    </ChatThread>
  ),
};

/**
 * `startAt="last-message"`: the list opens at the first line of a long last answer instead of
 * its end, with "Jump to latest" to go on.
 */
export const StartAtLastMessage: Story = {
  render: (args) => (
    <ChatThread {...args} startAt="last-message">
      <ChatMessage role="user" author="You" time={minutesAgo(12)}>
        How is my BTC position doing?
      </ChatMessage>
      <ChatMessage
        role="assistant"
        author="Assistant"
        avatar={assistantAvatar}
        time={minutesAgo(11)}
      >
        {answers[0]}
      </ChatMessage>
      <ChatMessage role="user" author="You" time={minutesAgo(10)}>
        Summarise the whole account for me.
      </ChatMessage>
      <ChatMessage
        role="assistant"
        author="Assistant"
        avatar={assistantAvatar}
        time={minutesAgo(9)}
      >
        {[...answers, ...answers, ...answers].join(" ")}
      </ChatMessage>
    </ChatThread>
  ),
};

/** No messages yet: the `empty` slot, here with suggested questions. */
export const Empty: Story = {
  render: (args) => (
    <ChatThread
      {...args}
      empty={
        <div className="flex max-w-xs flex-col items-center gap-3">
          <Text variant="body-sm" tone="muted" align="center">
            Ask about your positions, orders, bots or the market.
          </Text>
          <div className="flex flex-wrap justify-center gap-2">
            <Button type="button" variant="secondary" size="xs">
              My open positions
            </Button>
            <Button type="button" variant="secondary" size="xs">
              BTC funding rate
            </Button>
          </div>
        </div>
      }
    />
  ),
};

/**
 * A new answer streams in every few seconds. At the end the list follows it; scroll up and it
 * keeps its place, and "Jump to latest" counts the answers that arrived since.
 */
export const LiveFeed: Story = {
  render: function LiveFeedStory(args) {
    const [messages, setMessages] = useState<readonly DemoMessage[]>([
      { id: 1, role: "user", text: "Watch my positions and tell me what changes." },
      { id: 2, role: "assistant", text: answers[0] },
    ]);

    useEffect(() => {
      let next = 3;
      let streamed = 0;
      const timer = window.setInterval(() => {
        const id = next;
        const text = answers[id % answers.length];
        streamed += 12;
        if (streamed < text.length) {
          // Stream the newest answer a few characters at a time.
          const partial = text.slice(0, streamed);
          setMessages((current) => {
            const last = current[current.length - 1];
            if (last.id === id) {
              return [...current.slice(0, -1), { ...last, text: partial }];
            }
            const added: DemoMessage = { id, role: "assistant", text: partial, streaming: true };
            return [...current, added].slice(-FEED_LIMIT);
          });
          return;
        }
        setMessages((current) =>
          current.map((message) =>
            message.id === id ? { ...message, text, streaming: false } : message,
          ),
        );
        next += 1;
        streamed = 0;
      }, 120);
      return () => window.clearInterval(timer);
    }, []);

    return (
      <ChatThread {...args}>
        {messages.map((message) => (
          <ChatMessage
            key={message.id}
            role={message.role}
            author={message.role === "user" ? "You" : "Assistant"}
            avatar={message.role === "assistant" ? assistantAvatar : undefined}
            streaming={message.streaming}
          >
            {message.text}
          </ChatMessage>
        ))}
      </ChatThread>
    );
  },
};
