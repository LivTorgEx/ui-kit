"use client";

import {
  useCallback,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type FocusEvent,
  type MouseEvent,
  type PointerEvent,
  type ReactElement,
  type ReactNode,
} from "react";
import * as PopoverPrimitive from "@radix-ui/react-popover";

import { PortalContainerContext } from "../../context/PortalContainerContext";

export type TooltipSide = "top" | "right" | "bottom" | "left";
export type TooltipAlign = "start" | "center" | "end";

export interface TooltipProps {
  /** Supplementary text. Never put the only copy of important information in a tooltip. */
  content: ReactNode;
  /** A single focusable element that accepts a ref and event handlers (for example `Button`). */
  children: ReactElement;
  side?: TooltipSide;
  align?: TooltipAlign;
  /**
   * Mouse and pen hover delay before the tooltip opens. Keyboard focus and a touch tap on the
   * trigger open it immediately.
   */
  delayMs?: number;
  /** Render only the children, without any tooltip behavior. */
  disabled?: boolean;
}

/** Grace period that lets the pointer travel from the trigger onto the tooltip. */
const CLOSE_GRACE_MS = 100;

/** Closes the tooltip that is open now; null while none is open. */
let closeOpenTooltip: (() => void) | null = null;

/**
 * Accessible tooltip. With a mouse or pen it opens on hover (after `delayMs`) and closes on
 * pointer leave and on a press. Keyboard focus opens it immediately. On a touch screen a tap on
 * the trigger toggles it: the first tap opens it at once, a second tap on the trigger closes it,
 * and so does a tap outside. Blur and Esc always close it. The trigger's own click handler runs
 * on every tap. While open, the trigger is described by the tooltip through `aria-describedby`.
 * Positioning and dismissal reuse the kit's Radix popover primitive; the content renders with
 * `role="tooltip"` and never takes focus. At most one tooltip shows at a time: opening one closes
 * the one open before it (for example a focused field's tooltip when the pointer rests on another
 * trigger), so two tooltips never overlap.
 */
export function Tooltip({
  content,
  children,
  side = "top",
  align = "center",
  delayMs = 300,
  disabled = false,
}: TooltipProps) {
  const contentId = useId();
  const [open, setOpen] = useState(false);
  // Inside a modal `Dialog` the tooltip renders in the dialog, above it.
  const portalContainer = useContext(PortalContainerContext);
  const openTimerRef = useRef<number | undefined>(undefined);
  const closeTimerRef = useRef<number | undefined>(undefined);
  const anchorRef = useRef<HTMLElement | null>(null);
  /** `open` when a touch press started on the trigger; the click that ends the tap toggles it. */
  const tapStartOpenRef = useRef<boolean | null>(null);

  const clearTimers = useCallback(() => {
    window.clearTimeout(openTimerRef.current);
    window.clearTimeout(closeTimerRef.current);
  }, []);

  const setAnchor = useCallback((node: HTMLElement | null) => {
    anchorRef.current = node;
  }, []);

  useEffect(() => clearTimers, [clearTimers]);

  // Before paint, so the tooltip open before this one never shows together with it.
  useLayoutEffect(() => {
    if (!open) return;
    closeOpenTooltip?.();
    const close = () => {
      clearTimers();
      setOpen(false);
    };
    closeOpenTooltip = close;
    return () => {
      if (closeOpenTooltip === close) closeOpenTooltip = null;
    };
  }, [open, clearTimers]);

  if (disabled) {
    // Close while disabled, so re-enabling never shows a tooltip without hover or focus.
    if (open) setOpen(false);
    return children;
  }

  const show = () => {
    clearTimers();
    setOpen(true);
  };

  const hide = () => {
    clearTimers();
    setOpen(false);
  };

  const scheduleOpen = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType === "touch") return;
    clearTimers();
    openTimerRef.current = window.setTimeout(() => setOpen(true), delayMs);
  };

  const scheduleClose = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType === "touch") return;
    clearTimers();
    closeTimerRef.current = window.setTimeout(() => setOpen(false), CLOSE_GRACE_MS);
  };

  const handlePointerDown = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType !== "touch") {
      tapStartOpenRef.current = null;
      hide();
      return;
    }
    // A touch press only records the state; the click that ends the tap toggles from it, so
    // focus handlers that run in between cannot flip the result.
    clearTimers();
    tapStartOpenRef.current = open;
  };

  const toggleOnTap = (event: MouseEvent<HTMLElement>) => {
    const tapStartOpen = tapStartOpenRef.current;
    tapStartOpenRef.current = null;
    // Keyboard and programmatic clicks (`detail` 0) never toggle.
    if (tapStartOpen === null || event.detail === 0) return;
    clearTimers();
    setOpen(!tapStartOpen);
  };

  return (
    <PopoverPrimitive.Root
      open={open}
      onOpenChange={(next) => {
        if (!next) hide();
      }}
    >
      <PopoverPrimitive.Anchor
        asChild
        ref={setAnchor}
        aria-describedby={open ? contentId : undefined}
        onPointerEnter={scheduleOpen}
        onPointerLeave={scheduleClose}
        onPointerDown={handlePointerDown}
        onClick={toggleOnTap}
        onFocus={(event: FocusEvent<HTMLElement>) => {
          // Only keyboard focus opens immediately; focus from a pointer press does not.
          if (event.target.matches(":focus-visible")) show();
        }}
        onBlur={hide}
      >
        {children}
      </PopoverPrimitive.Anchor>
      <PopoverPrimitive.Portal container={portalContainer}>
        <PopoverPrimitive.Content
          id={contentId}
          role="tooltip"
          side={side}
          align={align}
          sideOffset={6}
          collisionPadding={8}
          onOpenAutoFocus={(event) => event.preventDefault()}
          onCloseAutoFocus={(event) => event.preventDefault()}
          onPointerDownOutside={(event) => {
            // The trigger is outside the Content, and Radix dismisses a touch press outside on
            // the click that ends it. The trigger's tap toggle owns taps on the trigger, so only
            // that toggle decides the result. Mouse and pen presses still dismiss here.
            const { target } = event;
            if (
              event.detail.originalEvent.pointerType === "touch" &&
              target instanceof Node &&
              anchorRef.current?.contains(target)
            ) {
              event.preventDefault();
            }
          }}
          // The tooltip never takes focus, so focus elsewhere never dismisses it: the trigger's
          // blur closes it. Radix adds its document `focusin` listener while the focus event
          // that opened the tooltip is still on its way to `document` (an app whose React root
          // is an element, not the document), so that same event would close it at once.
          onFocusOutside={(event) => event.preventDefault()}
          onPointerEnter={clearTimers}
          onPointerLeave={scheduleClose}
          // Square corners by design (first release): no `rounded-*` on tooltips.
          className="z-[70] max-w-xs bg-gray-900 px-2 py-1 text-xs text-white shadow-lg outline-none dark:bg-gray-800 dark:text-gray-100"
        >
          {content}
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  );
}
