"use client";

import { useLayoutEffect, useRef, useState, type PointerEvent, type RefObject } from "react";
import {
  clampToolbarOffset,
  draggedToolbarOffset,
  sameToolbarOffset,
  toolbarOffsetRange,
  ZERO_TOOLBAR_OFFSET,
  type ToolbarBox,
  type ToolbarOffset,
  type ToolbarOffsetRange,
  type ToolbarPoint,
} from "./toolbarDrag";

/** The pointer handlers and state `ToolbarDragHandle` puts on its grip. */
export interface ToolbarDragHandleBindings {
  /** True while the grip is being dragged. */
  dragging: boolean;
  onPointerDown: (event: PointerEvent<HTMLElement>) => void;
  onPointerMove: (event: PointerEvent<HTMLElement>) => void;
  onPointerUp: (event: PointerEvent<HTMLElement>) => void;
  onPointerCancel: (event: PointerEvent<HTMLElement>) => void;
  onLostPointerCapture: (event: PointerEvent<HTMLElement>) => void;
}

export interface ToolbarDragOptions {
  /** The toolbar element. */
  toolbarRef: RefObject<HTMLDivElement | null>;
  /** Only a floating toolbar moves. */
  floating: boolean;
  /** The controlled offset; `null` or unset is the place the layout classes give. */
  offset: ToolbarOffset | null | undefined;
  /** Receives the new offset when a drag ends; without it the toolbar cannot be dragged. */
  onOffsetChange: ((offset: ToolbarOffset) => void) | undefined;
}

export interface ToolbarDrag {
  /** The move to apply: the live one during a drag, else the controlled offset kept inside. */
  shown: ToolbarOffset;
  /** The grip bindings, or `null` when the toolbar cannot be dragged. */
  handle: ToolbarDragHandleBindings | null;
}

interface DragSession {
  pointerId: number;
  from: ToolbarPoint;
  start: ToolbarOffset;
  range: ToolbarOffsetRange;
  latest: ToolbarOffset;
}

/** The controlled offset moved back inside the container, for as long as it does not fit. */
interface FittedOffset {
  target: ToolbarOffset;
  value: ToolbarOffset;
}

/**
 * The padding box of the element the toolbar is positioned in (its offset parent), or the
 * viewport for a toolbar without one.
 */
function containerBox(toolbar: HTMLElement): ToolbarBox {
  const parent = toolbar.offsetParent;
  if (!(parent instanceof HTMLElement)) {
    const root = document.documentElement;
    return { left: 0, top: 0, right: root.clientWidth, bottom: root.clientHeight };
  }
  const rect = parent.getBoundingClientRect();
  const left = rect.left + parent.clientLeft;
  const top = rect.top + parent.clientTop;
  return { left, top, right: left + parent.clientWidth, bottom: top + parent.clientHeight };
}

function measureRange(toolbar: HTMLElement, applied: ToolbarOffset): ToolbarOffsetRange {
  return toolbarOffsetRange(toolbar.getBoundingClientRect(), applied, containerBox(toolbar));
}

/**
 * Drag state of a floating `Toolbar`. A drag on the grip moves the toolbar live and reports the
 * new offset once, when the pointer is released; a cancelled drag goes back. The shown offset is
 * kept inside the container: when the container or the toolbar resizes so that the controlled
 * offset no longer fits, the nearest fitting offset is shown (the controlled value is not
 * changed, so the toolbar returns when there is room again).
 */
export function useToolbarDrag({
  toolbarRef,
  floating,
  offset,
  onOffsetChange,
}: ToolbarDragOptions): ToolbarDrag {
  const target = offset ?? ZERO_TOOLBAR_OFFSET;
  const [live, setLive] = useState<ToolbarOffset | null>(null);
  const [fitted, setFitted] = useState<FittedOffset | null>(null);
  const session = useRef<DragSession | null>(null);
  const applied = useRef<ToolbarOffset>(ZERO_TOOLBAR_OFFSET);

  const shown =
    live ?? (fitted !== null && sameToolbarOffset(fitted.target, target) ? fitted.value : target);

  useLayoutEffect(() => {
    applied.current = shown;
  });

  const { x, y } = target;
  useLayoutEffect(() => {
    const toolbar = toolbarRef.current;
    if (!floating || toolbar === null || (x === 0 && y === 0)) return;
    const wanted: ToolbarOffset = { x, y };
    // The observer reports once right away (before the frame is painted) and on every resize.
    const fit = () => {
      if (session.current !== null) return;
      const value = clampToolbarOffset(wanted, measureRange(toolbar, applied.current));
      setFitted(sameToolbarOffset(value, wanted) ? null : { target: wanted, value });
    };
    const observer = new ResizeObserver(fit);
    observer.observe(toolbar);
    if (toolbar.offsetParent !== null) observer.observe(toolbar.offsetParent);
    return () => observer.disconnect();
  }, [floating, x, y, toolbarRef]);

  const finish = (event: PointerEvent<HTMLElement>, commit: boolean) => {
    const drag = session.current;
    if (drag === null || drag.pointerId !== event.pointerId) return;
    session.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    setLive(null);
    if (commit && !sameToolbarOffset(drag.latest, drag.start)) onOffsetChange?.(drag.latest);
  };

  if (!floating || onOffsetChange === undefined) return { shown, handle: null };

  return {
    shown,
    handle: {
      dragging: live !== null,
      onPointerDown: (event) => {
        const toolbar = toolbarRef.current;
        if (toolbar === null || event.button !== 0 || session.current !== null) return;
        // No text selection or focus move; the grip is not a toolbar item.
        event.preventDefault();
        event.currentTarget.setPointerCapture(event.pointerId);
        const start = applied.current;
        session.current = {
          pointerId: event.pointerId,
          from: { x: event.clientX, y: event.clientY },
          start,
          range: measureRange(toolbar, start),
          latest: start,
        };
        setLive(start);
      },
      onPointerMove: (event) => {
        const drag = session.current;
        if (drag === null || drag.pointerId !== event.pointerId) return;
        const latest = draggedToolbarOffset(
          drag.start,
          drag.from,
          { x: event.clientX, y: event.clientY },
          drag.range,
        );
        session.current = { ...drag, latest };
        setLive(latest);
      },
      onPointerUp: (event) => finish(event, true),
      onPointerCancel: (event) => finish(event, false),
      onLostPointerCapture: (event) => finish(event, false),
    },
  };
}
