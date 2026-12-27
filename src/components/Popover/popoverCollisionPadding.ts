import type { OverlayInsets } from "../../context/OverlayInsetsContext";

type Edge = "top" | "right" | "bottom" | "left";

/** A popover's `collisionPadding`: one value for every edge, or some edges (missing = 0). */
export type CollisionPadding = number | Partial<Record<Edge, number>>;

/**
 * The space a popover keeps from each viewport edge: the caller's collision padding plus the
 * part of the viewport the app's fixed bars cover at that edge.
 */
export function popoverCollisionPadding(
  padding: CollisionPadding,
  insets: OverlayInsets,
): Record<Edge, number> {
  const edge = (side: Edge) =>
    (typeof padding === "number" ? padding : (padding[side] ?? 0)) + (insets[side] ?? 0);
  return { top: edge("top"), right: edge("right"), bottom: edge("bottom"), left: edge("left") };
}
