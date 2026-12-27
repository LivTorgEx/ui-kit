"use client";

import { useCallback, useLayoutEffect, useRef, useState, type RefObject } from "react";
import {
  FITTING_TOOLBAR_SCROLL,
  sameToolbarScrollState,
  toolbarScrollDelta,
  toolbarScrollState,
  type ToolbarScrollDirection,
  type ToolbarScrollMetrics,
  type ToolbarScrollState,
} from "./toolbarScroll";
import type { ToolbarOrientation } from "./toolbarVariants";

export interface ToolbarScrollOptions {
  /** The toolbar element: the frame around the scroll buttons and the viewport. */
  toolbarRef: RefObject<HTMLDivElement | null>;
  /** The element that scrolls the items. */
  viewportRef: RefObject<HTMLDivElement | null>;
  /** The element that holds the items, inside the viewport. */
  contentRef: RefObject<HTMLDivElement | null>;
  orientation: ToolbarOrientation;
  /** Only a `scroll` toolbar measures; the state of the others is not used. */
  enabled: boolean;
  /** Receives the lengths each time the bar is measured (`Toolbar` `onScrollMetrics`). */
  onMetrics: ((metrics: ToolbarScrollMetrics) => void) | undefined;
}

export interface ToolbarScroll {
  /** Which scroll buttons show and which can be pressed. */
  state: ToolbarScrollState;
  /** Measures again; the viewport's scroll handler. */
  update: () => void;
  /** A scroll button press: scrolls the items most of a visible length that way. */
  scroll: (direction: ToolbarScrollDirection) => void;
}

function measure(
  toolbar: HTMLElement,
  viewport: HTMLElement,
  orientation: ToolbarOrientation,
): ToolbarScrollMetrics {
  return orientation === "vertical"
    ? {
        frame: toolbar.clientHeight,
        visible: viewport.clientHeight,
        content: viewport.scrollHeight,
        offset: viewport.scrollTop,
      }
    : {
        frame: toolbar.clientWidth,
        visible: viewport.clientWidth,
        content: viewport.scrollWidth,
        offset: viewport.scrollLeft,
      };
}

/**
 * Scroll state of a `scroll` toolbar. It measures again when the bar, the viewport or the items
 * change size (a resize, items added or removed, the buttons shown or hidden) and on every scroll
 * (the wheel, touch, a focused item brought into view, a button press), and gives each
 * measurement to `onMetrics`.
 */
export function useToolbarScroll({
  toolbarRef,
  viewportRef,
  contentRef,
  orientation,
  enabled,
  onMetrics,
}: ToolbarScrollOptions): ToolbarScroll {
  const [state, setState] = useState<ToolbarScrollState>(FITTING_TOOLBAR_SCROLL);
  // The latest `onMetrics`: a new function on a render does not restart the observer.
  const onMetricsRef = useRef(onMetrics);
  useLayoutEffect(() => {
    onMetricsRef.current = onMetrics;
  }, [onMetrics]);

  const update = useCallback(() => {
    const toolbar = toolbarRef.current;
    const viewport = viewportRef.current;
    if (toolbar === null || viewport === null) return;
    const metrics = measure(toolbar, viewport, orientation);
    onMetricsRef.current?.(metrics);
    const next = toolbarScrollState(metrics);
    setState((current) => (sameToolbarScrollState(current, next) ? current : next));
  }, [toolbarRef, viewportRef, orientation]);

  useLayoutEffect(() => {
    if (!enabled) return;
    const toolbar = toolbarRef.current;
    const viewport = viewportRef.current;
    const content = contentRef.current;
    if (toolbar === null || viewport === null || content === null) return;
    // The first measurement now, before the first paint (the observer's own first reports, one
    // per element, update the state only after a frame is painted).
    update();
    const observer = new ResizeObserver(update);
    observer.observe(toolbar);
    observer.observe(viewport);
    observer.observe(content);
    return () => observer.disconnect();
  }, [enabled, toolbarRef, viewportRef, contentRef, update]);

  const scroll = useCallback(
    (direction: ToolbarScrollDirection) => {
      const viewport = viewportRef.current;
      if (viewport === null) return;
      if (orientation === "vertical") {
        viewport.scrollBy({ top: toolbarScrollDelta(direction, viewport.clientHeight) });
      } else {
        viewport.scrollBy({ left: toolbarScrollDelta(direction, viewport.clientWidth) });
      }
    },
    [viewportRef, orientation],
  );

  return { state, update, scroll };
}
