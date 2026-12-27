/*
 * Geometry of a draggable floating toolbar. The toolbar's layout classes give it a place (for
 * example the top centre of a chart pane); the user's drag moves it from there by an offset, and
 * the offset is kept so that the whole toolbar stays inside the element it is positioned in.
 *
 * Plain math on viewport rectangles: `useToolbarDrag` measures the DOM and calls these.
 */

/** How far a floating toolbar is moved from the place its layout classes give it, in CSS pixels. */
export interface ToolbarOffset {
  readonly x: number;
  readonly y: number;
}

/** A point in viewport pixels, such as a pointer position. */
export interface ToolbarPoint {
  readonly x: number;
  readonly y: number;
}

/** A rectangle in viewport pixels (a `DOMRect` fits). */
export interface ToolbarBox {
  readonly left: number;
  readonly top: number;
  readonly right: number;
  readonly bottom: number;
}

/** The offsets that keep the toolbar inside its container, inclusive. */
export interface ToolbarOffsetRange {
  readonly minX: number;
  readonly maxX: number;
  readonly minY: number;
  readonly maxY: number;
}

/** The place the layout classes give: no move. */
export const ZERO_TOOLBAR_OFFSET: ToolbarOffset = { x: 0, y: 0 };

export function sameToolbarOffset(a: ToolbarOffset, b: ToolbarOffset): boolean {
  return a.x === b.x && a.y === b.y;
}

/**
 * The offsets that keep the toolbar inside `container`. `toolbar` is the toolbar's box measured
 * while `applied` moves it. A toolbar wider or taller than its container keeps its left or top
 * edge inside, so its drag handle stays reachable.
 */
export function toolbarOffsetRange(
  toolbar: ToolbarBox,
  applied: ToolbarOffset,
  container: ToolbarBox,
): ToolbarOffsetRange {
  const minX = container.left - (toolbar.left - applied.x);
  const minY = container.top - (toolbar.top - applied.y);
  return {
    minX,
    maxX: Math.max(minX, container.right - (toolbar.right - applied.x)),
    minY,
    maxY: Math.max(minY, container.bottom - (toolbar.bottom - applied.y)),
  };
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/** The nearest offset inside the range. */
export function clampToolbarOffset(
  offset: ToolbarOffset,
  range: ToolbarOffsetRange,
): ToolbarOffset {
  return {
    x: clamp(offset.x, range.minX, range.maxX),
    y: clamp(offset.y, range.minY, range.maxY),
  };
}

/**
 * The offset while a drag runs: the offset at the drag start moved by the pointer's travel from
 * `from` to `to`, in whole pixels, kept inside the range measured at the drag start.
 */
export function draggedToolbarOffset(
  start: ToolbarOffset,
  from: ToolbarPoint,
  to: ToolbarPoint,
  range: ToolbarOffsetRange,
): ToolbarOffset {
  return clampToolbarOffset(
    { x: Math.round(start.x + to.x - from.x), y: Math.round(start.y + to.y - from.y) },
    range,
  );
}
