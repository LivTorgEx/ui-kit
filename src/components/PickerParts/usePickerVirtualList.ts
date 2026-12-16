import { useLayoutEffect, useRef, useState, type RefObject, type UIEvent } from "react";

/** Height of every list row (options, headings, "All" and "None"), in px. */
export const PICKER_ROW_HEIGHT = 40;

/** Rows rendered above and below the visible ones. */
const OVERSCAN = 6;

/** Viewport height before the first measure (about the panel's list height). */
const INITIAL_VIEWPORT_HEIGHT = 320;

export interface PickerVirtualList {
  /** Ref of the scrolling list element. */
  ref: RefObject<HTMLDivElement | null>;
  onScroll: (event: UIEvent<HTMLDivElement>) => void;
  /** First rendered row index. */
  start: number;
  /** Row index after the last rendered row. */
  end: number;
  /** Height of all rows, in px. */
  totalHeight: number;
  /** The rendered scroll offset of the list, in px. */
  scrollTop: number;
  /**
   * Scrolls the list just enough to show the row. `topInset` (px) is the space at the top of the
   * viewport that covers rows, for example a pinned group heading.
   */
  scrollToRow: (index: number, topInset?: number) => void;
}

/**
 * Fixed-height row virtualization of a scrolling element: only the visible rows and an overscan
 * render. The scroll position returns to the top whenever `resetKey` changes.
 */
export function usePickerVirtualList(rowCount: number, resetKey: string): PickerVirtualList {
  const ref = useRef<HTMLDivElement>(null);
  // The offset belongs to one list (`resetKey`); a new list starts at 0 in the same render, so a
  // shorter list never renders an empty window.
  const [scroll, setScroll] = useState({ resetKey, top: 0 });
  const scrollTop = scroll.resetKey === resetKey ? scroll.top : 0;
  const setScrollTop = (top: number) => setScroll({ resetKey, top });
  const [viewportHeight, setViewportHeight] = useState(INITIAL_VIEWPORT_HEIGHT);

  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;
    // The observer reports the first size right after `observe`.
    const observer = new ResizeObserver(() => setViewportHeight(element.clientHeight));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useLayoutEffect(() => {
    if (ref.current) ref.current.scrollTop = 0;
  }, [resetKey]);

  const start = Math.max(0, Math.floor(scrollTop / PICKER_ROW_HEIGHT) - OVERSCAN);
  const end = Math.min(
    rowCount,
    Math.ceil((scrollTop + viewportHeight) / PICKER_ROW_HEIGHT) + OVERSCAN,
  );

  const scrollToRow = (index: number, topInset = 0) => {
    const element = ref.current;
    if (!element) return;
    const top = index * PICKER_ROW_HEIGHT;
    const bottom = top + PICKER_ROW_HEIGHT;
    if (top - topInset < element.scrollTop) element.scrollTop = Math.max(0, top - topInset);
    else if (bottom > element.scrollTop + element.clientHeight) {
      element.scrollTop = bottom - element.clientHeight;
    }
    // Render the target row now, before the scroll event arrives.
    setScrollTop(element.scrollTop);
  };

  return {
    ref,
    onScroll: (event) => setScrollTop(event.currentTarget.scrollTop),
    start,
    end,
    totalHeight: rowCount * PICKER_ROW_HEIGHT,
    scrollTop,
    scrollToRow,
  };
}
