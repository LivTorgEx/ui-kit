/** A rectangle in viewport CSS pixels. */
export interface SpotlightRect {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

export interface SpotlightPoint {
  x: number;
  y: number;
}

/** Space between the target and its ring, px. */
export const SPOTLIGHT_RING_PADDING_PX = 4;
/** Space between the ring and the hint bubble, px. */
const HINT_GAP_PX = 8;
/** Space the hint bubble keeps from the viewport edges (and the app's fixed bars), px. */
const EDGE_PX = 8;

/** The ring's rectangle: the target with the ring padding around it. */
export function spotlightRing(target: SpotlightRect): SpotlightRect {
  return {
    left: target.left - SPOTLIGHT_RING_PADDING_PX,
    top: target.top - SPOTLIGHT_RING_PADDING_PX,
    right: target.right + SPOTLIGHT_RING_PADDING_PX,
    bottom: target.bottom + SPOTLIGHT_RING_PADDING_PX,
  };
}

/**
 * Top-left corner of a `width`×`height` hint bubble beside the `ring`: below it when it fits
 * inside `bounds`, else above it when that fits, else on the side with more room. Its left edge
 * follows the ring's, kept inside `bounds`; a bubble taller than the room on both sides keeps
 * its top inside `bounds`.
 */
export function spotlightHintPosition(
  ring: SpotlightRect,
  width: number,
  height: number,
  bounds: SpotlightRect,
): SpotlightPoint {
  const minX = bounds.left + EDGE_PX;
  const maxX = Math.max(minX, bounds.right - EDGE_PX - width);
  const x = Math.min(Math.max(ring.left, minX), maxX);

  const minY = bounds.top + EDGE_PX;
  const maxY = Math.max(minY, bounds.bottom - EDGE_PX - height);
  const below = ring.bottom + HINT_GAP_PX;
  const above = ring.top - HINT_GAP_PX - height;
  /** Heights free for the bubble below and above the ring. */
  const roomBelow = bounds.bottom - EDGE_PX - below;
  const roomAbove = ring.top - HINT_GAP_PX - minY;
  let y: number;
  if (roomBelow >= height) y = below;
  else if (roomAbove >= height) y = above;
  else y = roomBelow >= roomAbove ? below : above;
  return { x: Math.round(x), y: Math.round(Math.min(Math.max(y, minY), maxY)) };
}

/**
 * Top-left corner of a `height` tall hint bubble docked at the bottom left (start) corner of
 * `bounds`, while its target has no place; a bubble taller than `bounds` keeps its top inside
 * them.
 */
export function spotlightDockPosition(height: number, bounds: SpotlightRect): SpotlightPoint {
  const minY = bounds.top + EDGE_PX;
  const y = Math.max(minY, bounds.bottom - EDGE_PX - height);
  return { x: Math.round(bounds.left + EDGE_PX), y: Math.round(y) };
}
