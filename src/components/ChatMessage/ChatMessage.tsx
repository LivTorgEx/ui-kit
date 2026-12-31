"use client";

import { Children, useContext, useId, useLayoutEffect, useRef, type ReactNode } from "react";
import { RelativeTime } from "../RelativeTime/RelativeTime";
import { ChatThreadContext } from "../ChatThread/chatThreadContext";
import { ChatMessageError } from "./ChatMessageError";
import { ChatToolStatusLine } from "./ChatToolStatusLine";
import { ChatTypingIndicator } from "./ChatTypingIndicator";
import type { ChatMessageRole, ChatToolStatus } from "./chatMessageTypes";
import {
  chatMessageActionsVariants,
  chatMessageAuthorVariants,
  chatMessageBodyVariants,
  chatMessageCaretVariants,
  chatMessageContentVariants,
  chatMessageMetaVariants,
  chatMessageVariants,
  chatToolNameVariants,
} from "./chatMessageVariants";

export interface ChatMessageLabels {
  /** Accessible names of a message without `author`, by role. */
  user: string;
  assistant: string;
  system: string;
  tool: string;
  /** Read in place of the typing dots. */
  typing: string;
  retry: string;
  /** The tool line per status; `tool` is the tool name in monospace. */
  toolRunning: (tool: ReactNode) => ReactNode;
  toolDone: (tool: ReactNode) => ReactNode;
  toolFailed: (tool: ReactNode) => ReactNode;
}

const DEFAULT_CHAT_MESSAGE_LABELS: ChatMessageLabels = {
  user: "Your message",
  assistant: "Assistant message",
  system: "System message",
  tool: "Tool call",
  typing: "Typing…",
  retry: "Retry",
  toolRunning: (tool) => <>Running {tool}</>,
  toolDone: (tool) => <>Ran {tool}</>,
  toolFailed: (tool) => <>{tool} failed</>,
};

interface ChatMessageCommonProps {
  /** The content; render text or markdown in the app. For `tool`, details under the line. */
  children?: ReactNode;
  /** Shown beside the message (not for `system`), for example an `Avatar`. */
  avatar?: ReactNode;
  /** Author label above the content; it names the message. */
  author?: ReactNode;
  /** When it was sent, as relative time with the absolute time in its title. */
  time?: Date;
  /**
   * The text is still arriving: typing dots before the first text, then a caret after it, and
   * `aria-busy`. The thread announces an assistant message once this turns off.
   */
  streaming?: boolean;
  /** An error under the content, as an error `Alert`; the thread announces it. */
  error?: ReactNode;
  /** Shows a Retry button under the error. */
  onRetry?: () => void;
  /** Buttons under the content, such as a `CopyButton`. */
  actions?: ReactNode;
  /** Text the thread announces instead of the content's text. */
  announcement?: string;
  labels?: Partial<ChatMessageLabels>;
}

/** A `user`, `assistant` or `system` message. */
export interface ChatTextMessageProps extends ChatMessageCommonProps {
  role: Exclude<ChatMessageRole, "tool">;
}

/** A tool call: a compact status line, with optional details as `children`. */
export interface ChatToolMessageProps extends ChatMessageCommonProps {
  role: "tool";
  /** The tool's name, shown in monospace. */
  toolName: ReactNode;
  toolStatus: ChatToolStatus;
}

export type ChatMessageProps = ChatTextMessageProps | ChatToolMessageProps;

/** Text and elements count as content; `null`, booleans and empty strings do not. */
function hasContent(children: ReactNode): boolean {
  return Children.toArray(children).some((child) => child !== "");
}

/**
 * One chat message, styled by `role`: `user` (a bubble on the right), `assistant` (plain text on
 * the left), `system` (a centred note) and `tool` (a compact status line: "Running <tool>" with
 * a spinner, then done or failed). Optional avatar, author and time; `streaming`, `error` with
 * Retry, and an `actions` slot.
 *
 * An `<article>` named by its author (or by its role). Inside a `ChatThread` it reports itself
 * so the thread can count it as unread and announce it.
 */
export function ChatMessage(props: ChatMessageProps) {
  const {
    role,
    children,
    avatar,
    author,
    time,
    streaming = false,
    error,
    onRetry,
    actions,
    announcement,
    labels,
  } = props;
  const text: ChatMessageLabels = { ...DEFAULT_CHAT_MESSAGE_LABELS, ...labels };
  const thread = useContext(ChatThreadContext);
  const authorId = useId();
  const contentRef = useRef<HTMLDivElement>(null);
  const errorRef = useRef<HTMLDivElement>(null);
  /** The state last reported to the thread; `null` until the message has reported. */
  const reportedRef = useRef<{ busy: boolean; failed: boolean } | null>(null);

  const tool = props.role === "tool" ? { name: props.toolName, status: props.toolStatus } : null;
  const busy = streaming || (tool !== null && tool.status === "running");
  const failed = error !== undefined && error !== null && error !== false && error !== "";
  const withContent = hasContent(children);

  useLayoutEffect(() => {
    const before = reportedRef.current;
    reportedRef.current = { busy, failed };
    if (thread === null) return;
    const messageText = announcement ?? contentRef.current?.textContent?.trim() ?? "";
    if (before === null) {
      thread.report({ kind: "added", role, busy, text: messageText });
    } else if (before.busy && !busy) {
      thread.report({ kind: "settled", role, busy, text: messageText });
    }
    if (failed && (before === null || !before.failed)) {
      thread.report({
        kind: "failed",
        role,
        busy,
        text: errorRef.current?.textContent?.trim() ?? "",
      });
    }
  }, [thread, role, busy, failed, announcement]);

  const toolLine =
    tool === null
      ? null
      : (tool.status === "running"
          ? text.toolRunning
          : tool.status === "done"
            ? text.toolDone
            : text.toolFailed)(<code className={chatToolNameVariants()}>{tool.name}</code>);

  return (
    <article
      aria-labelledby={author ? authorId : undefined}
      aria-label={author ? undefined : text[role]}
      aria-busy={busy || undefined}
      className={chatMessageVariants({ role })}
    >
      {avatar && role !== "system" ? <div className="shrink-0">{avatar}</div> : null}
      <div className={chatMessageBodyVariants({ role })}>
        {author || time ? (
          <div className={chatMessageMetaVariants({ role })}>
            {author ? (
              <span id={authorId} className={chatMessageAuthorVariants()}>
                {author}
              </span>
            ) : null}
            {time ? <RelativeTime value={time} /> : null}
          </div>
        ) : null}
        {tool !== null ? (
          <ChatToolStatusLine status={tool.status}>{toolLine}</ChatToolStatusLine>
        ) : null}
        {withContent ? (
          <div ref={contentRef} className={chatMessageContentVariants({ role })}>
            {children}
            {streaming ? <span aria-hidden="true" className={chatMessageCaretVariants()} /> : null}
          </div>
        ) : streaming ? (
          <ChatTypingIndicator label={text.typing} />
        ) : null}
        {failed ? (
          <ChatMessageError ref={errorRef} onRetry={onRetry} retryLabel={text.retry}>
            {error}
          </ChatMessageError>
        ) : null}
        {actions ? <div className={chatMessageActionsVariants({ role })}>{actions}</div> : null}
      </div>
    </article>
  );
}
