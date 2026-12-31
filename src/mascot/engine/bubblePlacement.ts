import { clamp } from "./math";
import type { MascotPoint } from "./types";

/** Room kept between the bubble and the viewport edges, px. */
const EDGE_PX = 8;
/** Gap between the bubble and the anchor above it, and below it when flipped, px. */
const ABOVE_PX = 14;
const BELOW_PX = 28;

/**
 * Top-left corner (viewport px) of a `width`×`height` speech bubble for the anchor (the top of
 * the head): centred over it and kept inside the viewport, below it when there is no room above.
 * The runtime places the shown bubble with it, and rest spots test the bubble they may show.
 */
export function placeBubble(
  anchorX: number,
  anchorY: number,
  width: number,
  height: number,
  viewportWidth: number,
  viewportHeight: number,
  out: MascotPoint,
): MascotPoint {
  out.x = Math.round(
    clamp(anchorX - width / 2, EDGE_PX, Math.max(EDGE_PX, viewportWidth - width - EDGE_PX)),
  );
  let y = anchorY - height - ABOVE_PX;
  if (y < EDGE_PX) y = Math.min(anchorY + BELOW_PX, viewportHeight - height - EDGE_PX);
  out.y = Math.round(y);
  return out;
}
