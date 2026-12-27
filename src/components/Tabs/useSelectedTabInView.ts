"use client";

import { useCallback, useLayoutEffect, useRef, type RefObject } from "react";
import { tabInViewOffset } from "./tabsScroll";

export interface SelectedTabInViewOptions {
  /** The element that scrolls the tabs. */
  viewportRef: RefObject<HTMLDivElement | null>;
  /** The element that holds the tabs, inside the viewport. */
  contentRef: RefObject<HTMLDivElement | null>;
  /** Only a `scroll` row keeps its selected tab in view. */
  enabled: boolean;
}

const SELECTED_TAB = '[role="tab"][aria-selected="true"]';

/**
 * Keeps the selected tab of a `scroll` tab row in view. When another tab becomes selected (a
 * click, the keyboard, or a selection the app sets) and when the visible part of the row changes
 * width (a resize, the scroll arrows shown or hidden), the row scrolls just enough to show the
 * whole selected tab. In between, the row stays where the user scrolled it.
 */
export function useSelectedTabInView({
  viewportRef,
  contentRef,
  enabled,
}: SelectedTabInViewOptions): void {
  // The selected tab last brought into view, so a render that keeps it does not scroll.
  const shownRef = useRef<Element | null>(null);

  const show = useCallback(() => {
    const viewport = viewportRef.current;
    const tab = contentRef.current?.querySelector(SELECTED_TAB) ?? null;
    if (viewport === null || tab === null) return;
    const frame = viewport.getBoundingClientRect();
    const box = tab.getBoundingClientRect();
    // The tab's start in the row's scroll coordinates (from the viewport's padding edge).
    const start = box.left - frame.left - viewport.clientLeft + viewport.scrollLeft;
    const next = tabInViewOffset(
      { offset: viewport.scrollLeft, visible: viewport.clientWidth },
      start,
      start + box.width,
    );
    if (next !== null) viewport.scrollTo({ left: next });
  }, [viewportRef, contentRef]);

  // After every render: a newly selected tab (the first one on mount) is brought into view.
  useLayoutEffect(() => {
    if (!enabled) {
      shownRef.current = null;
      return;
    }
    const tab = contentRef.current?.querySelector(SELECTED_TAB) ?? null;
    if (tab === shownRef.current) return;
    shownRef.current = tab;
    show();
  });

  useLayoutEffect(() => {
    if (!enabled) return;
    const viewport = viewportRef.current;
    if (viewport === null) return;
    let width = viewport.clientWidth;
    const observer = new ResizeObserver(() => {
      if (viewport.clientWidth === width) return;
      width = viewport.clientWidth;
      show();
    });
    observer.observe(viewport);
    return () => observer.disconnect();
  }, [enabled, viewportRef, show]);
}
