/*
 * Geometry of a scrolling toolbar (`Toolbar` with `scroll`). The items scroll inside the bar
 * along its orientation; an arrow button at each end shows while items do not fit, and it can be
 * pressed while items are hidden on its side.
 *
 * Plain math on lengths: `useToolbarScroll` measures the DOM and calls these.
 */

/** The end of the bar a scroll button sits at, and the way it scrolls the items. */
export type ToolbarScrollDirection = "back" | "forward";

/** Lengths along the toolbar's orientation, in CSS pixels. */
export interface ToolbarScrollMetrics {
  /** The inside of the whole bar: the room the items have without the scroll buttons. */
  readonly frame: number;
  /** The visible part of the scrolled items. */
  readonly visible: number;
  /** The scroll length of the items (with their padding); never less than `visible`. */
  readonly content: number;
  /** How far the items are scrolled from their start. */
  readonly offset: number;
}

export interface ToolbarScrollState {
  /** The items do not fit in the bar: the scroll buttons are shown. */
  readonly overflow: boolean;
  /** Items are hidden before the visible part: the `back` button can be pressed. */
  readonly back: boolean;
  /** Items are hidden after the visible part: the `forward` button can be pressed. */
  readonly forward: boolean;
}

/** Items that fit: no scroll buttons. */
export const FITTING_TOOLBAR_SCROLL: ToolbarScrollState = {
  overflow: false,
  back: false,
  forward: false,
};

/** Sub-pixel layout and the rounded scroll lengths may differ by up to this many pixels. */
const ROUNDING = 1;

/** A button press scrolls this part of the visible length, so the items at the edge stay in view. */
const PAGE_PART = 0.8;

/**
 * The scroll buttons a bar shows. The items overflow when they need more room than the whole
 * bar, measured without the buttons, so showing the buttons never decides whether they show.
 */
export function toolbarScrollState(metrics: ToolbarScrollMetrics): ToolbarScrollState {
  if (metrics.content - metrics.frame <= ROUNDING) return FITTING_TOOLBAR_SCROLL;
  return {
    overflow: true,
    back: metrics.offset > ROUNDING,
    forward: metrics.offset + metrics.visible < metrics.content - ROUNDING,
  };
}

export function sameToolbarScrollState(a: ToolbarScrollState, b: ToolbarScrollState): boolean {
  return a.overflow === b.overflow && a.back === b.back && a.forward === b.forward;
}

/** The signed distance one press of a scroll button scrolls the items. */
export function toolbarScrollDelta(direction: ToolbarScrollDirection, visible: number): number {
  const step = Math.max(1, Math.round(visible * PAGE_PART));
  return direction === "forward" ? step : -step;
}
