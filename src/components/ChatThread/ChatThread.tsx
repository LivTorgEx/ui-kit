"use client";

import {
  Children,
  useCallback,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
} from "react";
import { ArrowDown } from "lucide-react";
import { Badge } from "../Badge/Badge";
import { Button } from "../Button/Button";
import { ChatThreadContext, type ChatThreadContextValue } from "./chatThreadContext";
import {
  chatThreadContentVariants,
  chatThreadJumpVariants,
  chatThreadScrollerVariants,
  chatThreadVariants,
} from "./chatThreadVariants";

export interface ChatThreadLabels {
  /** Accessible name of the message list. */
  region: string;
  jumpToLatest: string;
  /** The count beside "Jump to latest": messages that arrived while scrolled up. */
  unread: (count: number) => string;
}

const DEFAULT_CHAT_THREAD_LABELS: ChatThreadLabels = {
  region: "Conversation",
  jumpToLatest: "Jump to latest",
  unread: (count) => `${count} new`,
};

export interface ChatThreadProps {
  /** `ChatMessage` elements, oldest first. */
  children?: ReactNode;
  /** Shown centred while there are no messages, for example suggested questions. */
  empty?: ReactNode;
  /**
   * Where the list opens once it has messages: `end` (default) at the latest message,
   * `last-message` at the top of the last message, for example to read a long answer from its
   * first line. Read once, when the first messages show.
   */
  startAt?: "end" | "last-message";
  labels?: Partial<ChatThreadLabels>;
}

/** Within this many pixels of the end the list counts as at the end. */
const END_TOLERANCE = 24;

/**
 * A scrollable chat message list that fills its parent. While the list is at its end it stays
 * there as messages arrive and grow (a streamed answer, a loaded image) and as the thread
 * resizes. Scrolled up, it keeps its place and shows "Jump to latest" with the count of messages
 * that arrived since; a message the user sends brings the list back to the end.
 *
 * The list is a `log` named by `labels.region` and keyboard-scrollable; "Jump to latest" leaves
 * focus on the list when it goes away. It is not a live region itself: a polite announcement
 * reads each new assistant message once it has finished streaming, and each new error, instead
 * of every streamed token. Messages present when the thread mounts are not announced.
 */
export function ChatThread({ children, empty, startAt = "end", labels }: ChatThreadProps) {
  const text: ChatThreadLabels = { ...DEFAULT_CHAT_THREAD_LABELS, ...labels };
  const scrollerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const followingRef = useRef(true);
  const lastTopRef = useRef(0);
  /** False until the messages present at mount have reported, so they are not announced. */
  const readyRef = useRef(false);
  /** The opening place (`startAt`) was applied to the first messages. */
  const openedRef = useRef(false);
  const [following, setFollowingState] = useState(true);
  const [unread, setUnread] = useState(0);
  const [announcement, setAnnouncement] = useState<{ id: number; text: string } | null>(null);
  const hasMessages = Children.toArray(children).length > 0;

  const setFollowing = useCallback((value: boolean) => {
    if (value) setUnread(0);
    if (followingRef.current === value) return;
    followingRef.current = value;
    setFollowingState(value);
  }, []);

  const scrollToEnd = useCallback(() => {
    const scroller = scrollerRef.current;
    if (scroller !== null) scroller.scrollTop = scroller.scrollHeight;
  }, []);

  const context = useMemo<ChatThreadContextValue>(
    () => ({
      report: (report) => {
        if (!readyRef.current) return;
        if (report.kind === "added") {
          if (report.role === "user") {
            setFollowing(true);
            scrollToEnd();
          } else if (!followingRef.current) {
            setUnread((count) => count + 1);
          }
        }
        const announce =
          report.kind === "failed" ||
          (report.role === "assistant" &&
            (report.kind === "settled" || (report.kind === "added" && !report.busy)));
        if (announce && report.text !== "") {
          setAnnouncement((previous) => ({ id: (previous?.id ?? 0) + 1, text: report.text }));
        }
      },
    }),
    [setFollowing, scrollToEnd],
  );

  // After the messages' own layout effects: later reports are new messages.
  useLayoutEffect(() => {
    readyRef.current = true;
    return () => {
      readyRef.current = false;
    };
  }, []);

  // Stay at the end while following: new and growing messages, and a resized thread.
  useLayoutEffect(() => {
    const scroller = scrollerRef.current;
    const content = contentRef.current;
    if (scroller === null || content === null) return;
    scroller.scrollTop = scroller.scrollHeight;
    const observer = new ResizeObserver(() => {
      if (followingRef.current) scroller.scrollTop = scroller.scrollHeight;
    });
    observer.observe(scroller);
    observer.observe(content);
    return () => observer.disconnect();
  }, []);

  // Open at the last message once the first messages show: the list stays there (it follows
  // again only from the end) and "Jump to latest" shows when the end is out of view. A parent
  // may still size the list after this effect (the assistant's column writes its width and
  // height in its own layout effect, which runs after its children's), so the list is held off
  // the end now and opened in the next frame, before it paints.
  useLayoutEffect(() => {
    if (openedRef.current || !hasMessages) return;
    openedRef.current = true;
    if (startAt !== "last-message") return;
    followingRef.current = false;
    let opened = false;
    const frame = window.requestAnimationFrame(() => {
      opened = true;
      const scroller = scrollerRef.current;
      const content = contentRef.current;
      const last = content?.lastElementChild;
      if (scroller === null || content === null || !(last instanceof HTMLElement)) {
        followingRef.current = true;
        return;
      }
      const padding = Number.parseFloat(window.getComputedStyle(content).paddingTop) || 0;
      const offset = last.getBoundingClientRect().top - scroller.getBoundingClientRect().top;
      scroller.scrollTop = Math.max(0, scroller.scrollTop + offset - padding);
      lastTopRef.current = scroller.scrollTop;
      const atEnd =
        scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight <= END_TOLERANCE;
      followingRef.current = atEnd;
      setFollowingState(atEnd);
    });
    return () => {
      if (opened) return;
      // Not opened yet (unmounted, or the messages or `startAt` changed first): the next
      // messages open it instead.
      window.cancelAnimationFrame(frame);
      openedRef.current = false;
      followingRef.current = true;
    };
  }, [hasMessages, startAt]);

  const handleScroll = () => {
    const scroller = scrollerRef.current;
    if (scroller === null) return;
    const top = scroller.scrollTop;
    // Only a move up leaves the end: keeping up with fast growth scrolls down, never up.
    const movedUp = top < lastTopRef.current - 1;
    lastTopRef.current = top;
    const atEnd = scroller.scrollHeight - top - scroller.clientHeight <= END_TOLERANCE;
    if (atEnd) setFollowing(true);
    else if (movedUp) setFollowing(false);
  };

  const jumpToLatest = (event: MouseEvent<HTMLButtonElement>) => {
    // The button goes away at the end: focus on it moves to the list instead of the page.
    if (event.currentTarget === document.activeElement) {
      scrollerRef.current?.focus({ preventScroll: true });
    }
    setFollowing(true);
    scrollToEnd();
  };

  return (
    <ChatThreadContext.Provider value={context}>
      <div className={chatThreadVariants()}>
        <div
          ref={scrollerRef}
          role="log"
          aria-live="off"
          aria-label={text.region}
          tabIndex={0}
          className={chatThreadScrollerVariants()}
          onScroll={handleScroll}
        >
          <div ref={contentRef} className={chatThreadContentVariants({ empty: !hasMessages })}>
            {hasMessages ? children : empty}
          </div>
        </div>
        {following ? null : (
          <div className={chatThreadJumpVariants()}>
            <Button
              type="button"
              variant="secondary"
              size="xs"
              className="pointer-events-auto gap-1.5 shadow-lg"
              onClick={jumpToLatest}
            >
              <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
              {text.jumpToLatest}
              {unread > 0 ? <Badge variant="active">{text.unread(unread)}</Badge> : null}
            </Button>
          </div>
        )}
        <div className="sr-only" aria-live="polite" aria-atomic="true">
          {announcement === null ? null : <p key={announcement.id}>{announcement.text}</p>}
        </div>
      </div>
    </ChatThreadContext.Provider>
  );
}
