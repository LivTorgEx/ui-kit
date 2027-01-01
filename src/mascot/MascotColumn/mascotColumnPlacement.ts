import type { SpotlightRect } from "../../components/Spotlight/spotlightPlacement";
import type { SpotlightPlace } from "../../context/spotlightPlaceStore";

/** Space between the anchor and the column, px (the Spotlight's hint gap). */
export const MASCOT_COLUMN_GAP_PX = 8;
/** Space the column keeps from the bounds, px (the Spotlight's edge margin). */
export const MASCOT_COLUMN_EDGE_PX = 8;

/** `anchor`: beside (or above / below) the mascot. `top`: full width along the top bound. */
export type MascotColumnEdge = "anchor" | "top";

export type MascotColumnGrow = "up" | "down";

export interface MascotColumnPlacementInput {
  /** Where the mascot rests, viewport px (`useMascotAnchor`). */
  anchor: SpotlightRect;
  /**
   * The room, viewport px: the viewport inside the app's fixed bars and inside the visual
   * viewport (above a soft keyboard).
   */
  bounds: SpotlightRect;
  /** The layout viewport's height, px: a CSS `bottom` counts from it. */
  viewportHeight: number;
  /** The column's width at its size, px; the room caps it. */
  width: number;
  /** md and up: the column sits beside the anchor; below md it takes the full width. */
  desktop: boolean;
  edge: MascotColumnEdge;
  /** The column's height now, px; it decides what `avoid` the column meets. */
  height: number;
  /** The shown Spotlight's ring and hint, which the column keeps clear of. */
  avoid: SpotlightPlace;
}

/**
 * The column's place: its left edge and width, then either CSS `top` (growing down) or CSS
 * `bottom` (growing up, measured from the layout viewport's bottom), and the most it may grow.
 */
export interface MascotColumnPlacement {
  left: number;
  width: number;
  top: number | null;
  bottom: number | null;
  maxHeight: number;
  grow: MascotColumnGrow;
}

type Layout = "right" | "left" | "vertical" | "full";

interface Candidate {
  layout: Layout;
  grow: MascotColumnGrow;
  /** Anchored at the bounds edge away from the Spotlight instead of at the anchor. */
  edge: boolean;
}

function clamp(value: number, low: number, high: number): number {
  return low > high ? (low + high) / 2 : Math.min(Math.max(value, low), high);
}

function meets(a: SpotlightRect, b: SpotlightRect | null): boolean {
  if (b === null) return false;
  return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
}

/** The column's left edge for `layout`. */
function leftOf(layout: Layout, input: MascotColumnPlacementInput, width: number): number {
  const { anchor, bounds } = input;
  const low = bounds.left + MASCOT_COLUMN_EDGE_PX;
  const high = bounds.right - MASCOT_COLUMN_EDGE_PX - width;
  switch (layout) {
    case "right":
      return anchor.right + MASCOT_COLUMN_GAP_PX;
    case "left":
      return anchor.left - MASCOT_COLUMN_GAP_PX - width;
    case "vertical":
      return clamp((anchor.left + anchor.right) / 2 - width / 2, low, high);
    case "full":
      return low;
  }
}

function place(
  candidate: Candidate,
  input: MascotColumnPlacementInput,
  width: number,
): { placement: MascotColumnPlacement; box: SpotlightRect } {
  const { anchor, bounds } = input;
  const minY = bounds.top + MASCOT_COLUMN_EDGE_PX;
  const maxY = bounds.bottom - MASCOT_COLUMN_EDGE_PX;
  const beside = candidate.layout === "right" || candidate.layout === "left";
  const left = leftOf(candidate.layout, input, width);
  let y: number;
  if (candidate.edge) y = candidate.grow === "up" ? maxY : minY;
  else if (candidate.grow === "up") y = beside ? anchor.bottom : anchor.top - MASCOT_COLUMN_GAP_PX;
  else y = beside ? anchor.top : anchor.bottom + MASCOT_COLUMN_GAP_PX;
  y = clamp(y, minY, maxY);
  const maxHeight = Math.max(0, candidate.grow === "up" ? y - minY : maxY - y);
  const height = Math.min(Math.max(0, input.height), maxHeight);
  const top = candidate.grow === "up" ? y - height : y;
  return {
    placement: {
      left: Math.round(left),
      width: Math.round(width),
      top: candidate.grow === "down" ? Math.round(y) : null,
      bottom: candidate.grow === "up" ? Math.round(input.viewportHeight - y) : null,
      maxHeight: Math.floor(maxHeight),
      grow: candidate.grow,
    },
    box: { left, top, right: left + width, bottom: top + height },
  };
}

/**
 * Where the assistant's column goes, from the mascot's rest anchor (it never follows a
 * flight). Desktop: right of the anchor when the column fits, else left, else above or below it
 * (centred, kept inside the bounds). Phone: the full width above or below the anchor. It grows
 * up when the anchor's centre is in the lower half of the bounds, else down: growing up its
 * bottom sits at the anchor's bottom (beside) or above the anchor (vertical), so a growing
 * column pushes away from the mascot. `edge="top"`: full width along the top bound, growing
 * down. An anchor outside the bounds (a home under the soft keyboard) is clamped to them.
 *
 * When the column's box meets the Spotlight's ring or hint, it tries the other side, then the
 * other growth direction (on each side), then the bounds edge away from the ring, and takes the
 * first that keeps clear with room for the whole column (else the first that keeps clear).
 */
export function mascotColumnPlacement(input: MascotColumnPlacementInput): MascotColumnPlacement {
  const { anchor, bounds, avoid } = input;
  const room = Math.max(0, bounds.right - bounds.left - 2 * MASCOT_COLUMN_EDGE_PX);
  if (input.edge === "top") {
    return place({ layout: "full", grow: "down", edge: true }, input, room).placement;
  }
  const centreY = (anchor.top + anchor.bottom) / 2;
  const grow: MascotColumnGrow = centreY > (bounds.top + bounds.bottom) / 2 ? "up" : "down";
  const other: MascotColumnGrow = grow === "up" ? "down" : "up";
  const width = input.desktop ? Math.min(input.width, room) : room;
  const layouts: Layout[] = [];
  if (!input.desktop) {
    layouts.push("full");
  } else {
    if (anchor.right + MASCOT_COLUMN_GAP_PX + width <= bounds.right - MASCOT_COLUMN_EDGE_PX) {
      layouts.push("right");
    }
    if (anchor.left - MASCOT_COLUMN_GAP_PX - width >= bounds.left + MASCOT_COLUMN_EDGE_PX) {
      layouts.push("left");
    }
    if (layouts.length === 0) layouts.push("vertical");
  }
  const candidates: Candidate[] = [{ layout: layouts[0], grow, edge: false }];
  if (avoid === null) return place(candidates[0], input, width).placement;
  for (const layout of layouts.slice(1)) candidates.push({ layout, grow, edge: false });
  for (const layout of layouts) candidates.push({ layout, grow: other, edge: false });
  // The bounds edge away from the ring (the docked hint while the ring hides): the top edge for
  // a ring in the lower half.
  const shown = avoid.ring === null ? avoid.hint : avoid.ring;
  const shownCentreY = (shown.top + shown.bottom) / 2;
  const away: MascotColumnGrow = shownCentreY > (bounds.top + bounds.bottom) / 2 ? "down" : "up";
  for (const layout of layouts) candidates.push({ layout, grow: away, edge: true });
  const tries = candidates.map((candidate) => place(candidate, input, width));
  const clear = tries.filter(
    (next) => !meets(next.box, avoid.ring) && !meets(next.box, avoid.hint),
  );
  // The first place that keeps clear with room for the whole column, else the first that keeps
  // clear at all, else the last try (the bounds edge away from the ring).
  const roomy = clear.find((next) => next.placement.maxHeight >= input.height);
  return (roomy ?? clear[0] ?? tries[tries.length - 1]).placement;
}
