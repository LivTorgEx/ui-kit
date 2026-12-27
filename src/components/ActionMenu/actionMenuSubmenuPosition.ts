import type { ActionMenuAlign, ActionMenuSide } from "./actionMenuTypes";

/** Where a submenu's popover opens against its row. */
export interface ActionMenuSubmenuPosition {
  side: ActionMenuSide;
  align: ActionMenuAlign;
  sideOffset: number;
  alignOffset: number;
}

/** Left and right edge of a box, px from the viewport's left edge. */
export interface HorizontalEdges {
  left: number;
  right: number;
}

/**
 * Beside the row, its first row level with the row (the list's top padding): on the right, or
 * on the left when only that side has room (the popover flips).
 */
export const SUBMENU_BESIDE: ActionMenuSubmenuPosition = {
  side: "right",
  align: "start",
  sideOffset: 2,
  alignOffset: -4,
};

/**
 * Over the menu, right under the row (above it when there is no room below), starting at the
 * row's left edge: more room on the right. The popover shifts it inside the viewport.
 */
const SUBMENU_OVER_START: ActionMenuSubmenuPosition = {
  side: "bottom",
  align: "start",
  sideOffset: 0,
  alignOffset: 0,
};

/** As `SUBMENU_OVER_START`, ending at the row's right edge: more room on the left. */
const SUBMENU_OVER_END: ActionMenuSubmenuPosition = { ...SUBMENU_OVER_START, align: "end" };

/**
 * Where a submenu `width` px wide opens against its `row`, in the part of the viewport no fixed
 * bar covers (`viewport`): beside the row when one side has room for it, otherwise over the menu
 * under the row, so it stays inside the viewport instead of running past its edge (a phone).
 */
export function submenuPosition(
  row: HorizontalEdges,
  width: number,
  viewport: HorizontalEdges,
): ActionMenuSubmenuPosition {
  const roomRight = viewport.right - row.right - SUBMENU_BESIDE.sideOffset;
  const roomLeft = row.left - viewport.left - SUBMENU_BESIDE.sideOffset;
  if (width <= Math.max(roomLeft, roomRight)) return SUBMENU_BESIDE;
  return roomLeft > roomRight ? SUBMENU_OVER_END : SUBMENU_OVER_START;
}
