/*
 * Geometry of a scrolling tab row (`Tabs` with `scroll`): the selected tab is kept in view.
 *
 * Plain math on lengths: `useSelectedTabInView` measures the DOM and calls this.
 */

/** Sub-pixel layout and the rounded scroll offsets may differ by up to this many pixels. */
const ROUNDING = 1;

/** The visible part of a scrolled row, in CSS pixels along the row. */
export interface TabScrollView {
  /** How far the tabs are scrolled from their start. */
  readonly offset: number;
  /** The visible length. */
  readonly visible: number;
}

/**
 * The scroll offset that shows the whole tab from `start` to `end` (in the row's scroll
 * coordinates), or `null` while it is already in view. The row scrolls as little as it can; a tab
 * longer than the visible part shows from its start.
 */
export function tabInViewOffset(view: TabScrollView, start: number, end: number): number | null {
  if (start < view.offset - ROUNDING) return start;
  if (end > view.offset + view.visible + ROUNDING) {
    return Math.min(start, end - view.visible);
  }
  return null;
}
