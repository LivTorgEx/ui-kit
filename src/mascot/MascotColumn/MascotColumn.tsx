"use client";

import {
  use,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
} from "react";
import { OverlayInsetsContext } from "../../context/OverlayInsetsContext";
import { spotlightPlaceSnapshot, subscribeSpotlightPlace } from "../../context/spotlightPlaceStore";
import { useMediaQuery } from "../../hooks/useMediaQuery";
import { useVisualViewportBounds } from "../../hooks/useVisualViewportBounds";
import { useMascotAnchor } from "../useMascotAnchor";
import {
  MASCOT_COLUMN_GAP_PX,
  mascotColumnPlacement,
  type MascotColumnEdge,
  type MascotColumnGrow,
  type MascotColumnPlacement,
} from "./mascotColumnPlacement";
import {
  MASCOT_COLUMN_FULL_ROOM,
  mascotColumnRoom,
  sameMascotColumnRoom,
  type MascotColumnRoom,
} from "./mascotColumnRoom";
import {
  mascotColumnSlotContentVariants,
  mascotColumnSlotVariants,
  mascotColumnVariants,
} from "./mascotColumnVariants";

/** `default`: the composer card, 360px. `chat`: the chat card, 560px. */
export type MascotColumnSize = "default" | "chat";

/** A text the column's status region reads once; a new `id` reads it again. */
export interface MascotColumnAnnouncement {
  id: string;
  text: string;
}

export interface MascotColumnProps {
  /** Id of the column, for the home button's `aria-controls`. */
  id: string;
  /** Accessible name of the column region, for example "Assistant". */
  label: string;
  size: MascotColumnSize;
  /** `top`: full width along the top bound, for phones while a page sheet is open. */
  edge: MascotColumnEdge;
  /** Nearest the mascot: the composer card. */
  composer?: ReactNode;
  /** The action waiting for the user; never clipped, it scrolls inside when the room is short. */
  confirm?: ReactNode;
  /** The run status. */
  status?: ReactNode;
  /** The answer bubble, the quick actions or the chat card. */
  answer?: ReactNode;
  /** Farthest from the mascot: notices. */
  notices?: ReactNode;
  /** Read by the column's polite status region: a tool change, "Answer ready", "Confirm needed". */
  announcement: MascotColumnAnnouncement | null;
  /** Escape inside the column, unless something in it handled the key already. */
  onEscape: () => void;
}

type SlotName = "composer" | "confirm" | "status" | "answer" | "notices";

/** The slots from the mascot outward. */
const SLOTS_OUTWARD: readonly SlotName[] = ["composer", "confirm", "status", "answer", "notices"];
const SLOTS_INWARD: readonly SlotName[] = ["notices", "answer", "status", "confirm", "composer"];

const DESKTOP_QUERY = "(min-width: 768px)";
/** The column widths in rem (`w-[22.5rem]`, `w-[35rem]`). */
const WIDTH_REM: Record<MascotColumnSize, number> = { default: 22.5, chat: 35 };

function hasNode(node: ReactNode): boolean {
  return node !== undefined && node !== null && node !== false;
}

function heightOf(ref: RefObject<HTMLDivElement | null>, present: boolean): number | null {
  const node = ref.current;
  return present && node !== null ? node.offsetHeight : null;
}

function marked(root: HTMLElement, selector: string): HTMLElement | null {
  const found = root.querySelector(selector);
  return found instanceof HTMLElement ? found : null;
}

/** The status in full and its main block (`MascotStatus`); unknown content counts as one block. */
function statusHeights(node: HTMLElement | null): { full: number; main: number } | null {
  if (node === null) return null;
  const full = node.offsetHeight;
  const main = marked(node, "[data-mascot-status-main]");
  return { full, main: main === null ? full : Math.min(full, main.offsetHeight) };
}

/**
 * The answer in full and its header and footer alone (`MascotSurface`): a clamped body counts
 * up to its clamp, a `fill` surface (the chat card) takes all the room.
 */
function answerHeights(node: HTMLElement | null): { full: number; min: number } | null {
  if (node === null) return null;
  const surface = marked(node, "[data-mascot-surface]");
  const body = surface === null ? null : marked(surface, "[data-mascot-surface-body]");
  if (surface === null || body === null) return { full: node.offsetHeight, min: node.offsetHeight };
  const min = Math.max(0, node.offsetHeight - body.offsetHeight);
  if (surface.hasAttribute("data-fill")) return { full: Number.POSITIVE_INFINITY, min };
  const clamp = Number.parseFloat(window.getComputedStyle(body).maxHeight);
  const natural = Number.isFinite(clamp) ? Math.min(body.scrollHeight, clamp) : body.scrollHeight;
  return { full: min + natural, min };
}

function writePlacement(column: HTMLElement, placement: MascotColumnPlacement): void {
  const style = column.style;
  style.left = `${placement.left}px`;
  style.width = `${placement.width}px`;
  style.top = placement.top === null ? "" : `${placement.top}px`;
  style.bottom = placement.bottom === null ? "" : `${placement.bottom}px`;
  style.maxHeight = `${placement.maxHeight}px`;
}

/**
 * The assistant's floating column beside the mascot's rest spot (`useMascotAnchor`): the
 * composer, the confirm card, the run status, the answer (or the quick actions or the chat card)
 * and the notices, as separate square surfaces with an 8px gap and no backdrop. Render it inside
 * `AssistantLayer`, after `MascotStage` and the `Spotlight`, so it paints over both.
 *
 * - **Place:** from the rest anchor, never following a flight; a drop moves it. Desktop: right
 *   of the anchor, else left, else above or below it; phones: the full width. It grows away
 *   from the mascot: up when the anchor is in the lower half of the room, else down. The room
 *   is the viewport inside the app's fixed bars (`OverlayInsetsProvider`) and the visual
 *   viewport (above a soft keyboard). `edge="top"` puts it along the top bound instead.
 * - **Order:** from the mascot outward composer, confirm, status, answer, notices; the DOM
 *   follows what the user sees, so Tab does too.
 * - **Room:** the height fits the content up to the room. When the room is short, the status
 *   tool lines give way first, then the answer body (it scrolls inside, then shrinks to its
 *   header), the notices, the answer and the status; the composer and the confirm always show,
 *   and the confirm alone scrolls when both are taller than the room.
 * - **Spotlight:** the column keeps clear of the shown Spotlight's ring and hint: it tries the
 *   other side, the other growth direction, then the edge away from the ring.
 * - **Keys and screen readers:** Escape inside it calls `onEscape` once per press unless a part
 *   of it handled the key (popovers close themselves, a page drawer stays open). A `region`
 *   named by `label` while it has content; an always-mounted polite status region reads
 *   `announcement`. Nothing in it takes focus by itself or traps it.
 *
 * It places itself only on a change (anchor, insets, viewport, its own size, the Spotlight),
 * without a loop of its own.
 */
export function MascotColumn({
  id,
  label,
  size,
  edge,
  composer,
  confirm,
  status,
  answer,
  notices,
  announcement,
  onEscape,
}: MascotColumnProps) {
  const anchor = useMascotAnchor();
  const insets = use(OverlayInsetsContext);
  const visual = useVisualViewportBounds();
  const desktop = useMediaQuery(DESKTOP_QUERY, true);
  const columnRef = useRef<HTMLDivElement>(null);
  const composerRef = useRef<HTMLDivElement>(null);
  const confirmRef = useRef<HTMLDivElement>(null);
  const statusRef = useRef<HTMLDivElement>(null);
  const answerRef = useRef<HTMLDivElement>(null);
  const noticesRef = useRef<HTMLDivElement>(null);
  const [grow, setGrow] = useState<MascotColumnGrow>("up");
  const [room, setRoom] = useState<MascotColumnRoom>(MASCOT_COLUMN_FULL_ROOM);
  const growRef = useRef<MascotColumnGrow>("up");
  const roomRef = useRef<MascotColumnRoom>(MASCOT_COLUMN_FULL_ROOM);

  const present: Record<SlotName, boolean> = {
    composer: hasNode(composer),
    confirm: hasNode(confirm),
    status: hasNode(status),
    answer: hasNode(answer),
    notices: hasNode(notices),
  };
  const content: Record<SlotName, ReactNode> = { composer, confirm, status, answer, notices };
  const refs: Record<SlotName, RefObject<HTMLDivElement | null>> = {
    composer: composerRef,
    confirm: confirmRef,
    status: statusRef,
    answer: answerRef,
    notices: noticesRef,
  };
  const filled = SLOTS_OUTWARD.some((slot) => present[slot]);
  const presence = SLOTS_OUTWARD.map((slot) => (present[slot] ? "1" : "0")).join("");

  // Measures the slots, places the column and shares its room. Called on every change that
  // can move or resize it; it writes the place straight to the element.
  const layout = useEffectEvent(() => {
    const column = columnRef.current;
    if (column === null) return;
    const viewport = document.documentElement;
    const composerHeight = heightOf(composerRef, present.composer);
    const confirmHeight = heightOf(confirmRef, present.confirm);
    const statusHeight = statusHeights(present.status ? statusRef.current : null);
    const answerHeight = answerHeights(present.answer ? answerRef.current : null);
    const noticesHeight = heightOf(noticesRef, present.notices);
    const parts = [
      composerHeight,
      confirmHeight,
      statusHeight?.full ?? null,
      answerHeight === null ? null : Math.min(answerHeight.full, viewport.clientHeight),
      noticesHeight,
    ].filter((part): part is number => part !== null);
    const natural =
      parts.reduce((sum, part) => sum + part, 0) +
      Math.max(0, parts.length - 1) * MASCOT_COLUMN_GAP_PX;
    const rem = Number.parseFloat(window.getComputedStyle(viewport).fontSize) || 16;
    const placement = mascotColumnPlacement({
      anchor,
      bounds: {
        left: insets.left ?? 0,
        top: Math.max(insets.top ?? 0, visual.top),
        right: viewport.clientWidth - (insets.right ?? 0),
        bottom: viewport.clientHeight - Math.max(insets.bottom ?? 0, visual.bottom),
      },
      viewportHeight: viewport.clientHeight,
      width: WIDTH_REM[size] * rem,
      desktop,
      edge,
      height: natural,
      avoid: spotlightPlaceSnapshot(),
    });
    writePlacement(column, placement);
    if (placement.grow !== growRef.current) {
      growRef.current = placement.grow;
      setGrow(placement.grow);
    }
    const next = mascotColumnRoom({
      room: placement.maxHeight,
      gap: MASCOT_COLUMN_GAP_PX,
      composer: composerHeight,
      confirm: confirmHeight,
      status: statusHeight,
      answer: answerHeight,
      notices: noticesHeight,
    });
    if (!sameMascotColumnRoom(next, roomRef.current)) {
      roomRef.current = next;
      setRoom(next);
    }
  });

  // Placed before the first paint, then again when the anchor, the bars, the viewport, the
  // width or the slots change, when a slot resizes and when the Spotlight moves.
  useLayoutEffect(() => {
    layout();
  }, [anchor, insets, visual, desktop, size, edge, presence]);

  useLayoutEffect(() => {
    const column = columnRef.current;
    if (column === null) return;
    const relayout = () => layout();
    const observer = new ResizeObserver(relayout);
    observer.observe(column);
    for (const ref of [composerRef, confirmRef, statusRef, answerRef, noticesRef]) {
      if (ref.current !== null) observer.observe(ref.current);
    }
    const stopSpotlight = subscribeSpotlightPlace(relayout);
    window.addEventListener("resize", relayout);
    return () => {
      observer.disconnect();
      stopSpotlight();
      window.removeEventListener("resize", relayout);
    };
  }, [presence]);

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "Escape" || event.defaultPrevented) return;
    // Keys from the column's own elements only: a popover opened from it closes itself.
    const target = event.target;
    if (!(target instanceof Node) || !event.currentTarget.contains(target)) return;
    event.preventDefault();
    onEscape();
  };

  const order = grow === "up" ? SLOTS_INWARD : SLOTS_OUTWARD;
  return (
    <div
      ref={columnRef}
      id={id}
      role={filled ? "region" : undefined}
      aria-label={filled ? label : undefined}
      className={mascotColumnVariants({
        size,
        layout: desktop && edge === "anchor" ? "side" : "full",
      })}
      onKeyDown={handleKeyDown}
    >
      {order.map((slot) =>
        present[slot] ? (
          <div
            key={slot}
            className={mascotColumnSlotVariants({
              slot,
              scroll: slot === "confirm" && room.confirmMaxHeight !== null,
              clip: slot === "status" && room.statusMaxHeight !== null,
              hidden:
                (slot === "status" && !room.status) ||
                (slot === "answer" && !room.answer) ||
                (slot === "notices" && !room.notices),
            })}
            style={{
              maxHeight:
                slot === "confirm"
                  ? (room.confirmMaxHeight ?? undefined)
                  : slot === "status"
                    ? (room.statusMaxHeight ?? undefined)
                    : undefined,
            }}
          >
            <div ref={refs[slot]} className={mascotColumnSlotContentVariants({ slot })}>
              {content[slot]}
            </div>
          </div>
        ) : null,
      )}
      <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {announcement === null ? null : <p key={announcement.id}>{announcement.text}</p>}
      </div>
    </div>
  );
}
