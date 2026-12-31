"use client";

import {
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  type ReactNode,
  type UIEvent,
} from "react";
import { chatMessageCaretVariants } from "../../components/ChatMessage/chatMessageVariants";
import {
  mascotSurfaceBodyVariants,
  mascotSurfaceContentVariants,
  mascotSurfaceFooterVariants,
  mascotSurfaceHeaderVariants,
  mascotSurfaceVariants,
} from "./mascotSurfaceVariants";

/** The stripe on the surface's left edge: `assistant` emerald, `info` sky, `warning` amber, `error` rose. */
export type MascotSurfaceTone = "plain" | "assistant" | "info" | "warning" | "error";

export interface MascotSurfaceProps {
  tone?: MascotSurfaceTone;
  /** The chat card: it takes the room the column gives it, and its body is a flex column. */
  fill?: boolean;
  /** Accessible name of the surface. */
  label: string;
  /** The header row: a title or question and icon buttons, such as Dismiss. */
  header?: ReactNode;
  /** Clamps the body to 3 or 8 lines; the rest scrolls inside it. */
  lines?: 3 | 8;
  /**
   * The text is still arriving: a caret follows it, and the body stays at its end unless the
   * user scrolled up. Nothing jumps when it stops.
   */
  streaming?: boolean;
  /** The footer row, such as "Show full answer" or "Open chat". */
  footer?: ReactNode;
  /**
   * The body is announced at once (`role="alert"`), for a notice that blocks the assistant,
   * such as "unavailable".
   */
  alert?: boolean;
  /** A clamped body reports whether it holds more than it shows. */
  onOverflowChange?: (clamped: boolean) => void;
  children: ReactNode;
}

/** Within this many pixels of the end the body counts as at the end. */
const END_TOLERANCE = 8;

/**
 * One surface of the assistant's floating column: the answer bubble, a notice, the quick
 * actions or (`fill`) the chat card. A `<section>` named by `label`, with an optional header
 * row, the body and an optional footer row. With `lines` the body is clamped to 3 or 8 lines,
 * scrolls inside (keyboard-scrollable) and reports its overflow (`onOverflowChange`), so the app
 * offers "Show full answer" or "Open chat". While `streaming` it shows the caret and stays at the
 * end unless the user scrolled up. Square corners; the tone is a stripe on the left edge.
 */
export function MascotSurface({
  tone = "plain",
  fill = false,
  label,
  header,
  lines,
  streaming = false,
  footer,
  alert = false,
  onOverflowChange,
  children,
}: MascotSurfaceProps) {
  const bodyRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const followingRef = useRef(true);
  const lastTopRef = useRef(0);
  const streamingRef = useRef(streaming);
  const clampedRef = useRef<boolean | null>(null);
  const hasHeader = header !== undefined && header !== null;
  const hasFooter = footer !== undefined && footer !== null;
  const clamp = lines !== undefined && !fill;

  const reportOverflow = useEffectEvent((clamped: boolean) => onOverflowChange?.(clamped));

  useLayoutEffect(() => {
    streamingRef.current = streaming;
    const body = bodyRef.current;
    if (!streaming || body === null) return;
    // A new stream starts at its end.
    followingRef.current = true;
    body.scrollTop = body.scrollHeight;
  }, [streaming]);

  // Keep a streaming body at its end as it grows, and report whether a clamped body overflows.
  useEffect(() => {
    const body = bodyRef.current;
    const content = contentRef.current;
    if (!clamp || body === null || content === null) return;
    const update = () => {
      if (streamingRef.current && followingRef.current) body.scrollTop = body.scrollHeight;
      const clamped = body.scrollHeight - body.clientHeight > 1;
      if (clamped === clampedRef.current) return;
      clampedRef.current = clamped;
      reportOverflow(clamped);
    };
    const observer = new ResizeObserver(update);
    observer.observe(body);
    observer.observe(content);
    update();
    return () => observer.disconnect();
  }, [clamp]);

  const handleScroll = (event: UIEvent<HTMLDivElement>) => {
    const body = event.currentTarget;
    const top = body.scrollTop;
    const movedUp = top < lastTopRef.current - 1;
    lastTopRef.current = top;
    if (body.scrollHeight - top - body.clientHeight <= END_TOLERANCE) followingRef.current = true;
    else if (movedUp) followingRef.current = false;
  };

  return (
    <section
      aria-label={label}
      className={mascotSurfaceVariants({ tone, fill })}
      data-mascot-surface=""
      data-fill={fill ? "" : undefined}
    >
      {hasHeader ? <div className={mascotSurfaceHeaderVariants()}>{header}</div> : null}
      <div
        ref={bodyRef}
        role={alert ? "alert" : undefined}
        tabIndex={clamp ? 0 : undefined}
        className={mascotSurfaceBodyVariants({
          lines: lines ?? "none",
          fill,
          header: hasHeader,
        })}
        data-mascot-surface-body=""
        onScroll={clamp ? handleScroll : undefined}
      >
        <div ref={contentRef} className={mascotSurfaceContentVariants({ fill })}>
          {children}
          {streaming ? <span aria-hidden="true" className={chatMessageCaretVariants()} /> : null}
        </div>
      </div>
      {hasFooter ? <div className={mascotSurfaceFooterVariants()}>{footer}</div> : null}
    </section>
  );
}
