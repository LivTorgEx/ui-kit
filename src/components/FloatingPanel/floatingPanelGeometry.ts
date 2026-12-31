/*
 * Geometry of a `FloatingPanel`: the box the panel shows for its layout inside the usable
 * viewport, the dock a drag ends on, and how a move or a resize changes the box.
 *
 * Plain math on viewport pixels: `FloatingPanel` measures the viewport once per resize and the
 * gestures read nothing from the DOM while they run.
 */

/** A viewport edge the panel can dock to. */
export type FloatingPanelDockSide = "left" | "right" | "bottom";

/** `floating`: at `position`; a side: full height (`left`, `right`) or full width (`bottom`). */
export type FloatingPanelDock = "floating" | FloatingPanelDockSide;

/** A point in viewport pixels. */
export interface FloatingPanelPoint {
  readonly x: number;
  readonly y: number;
}

export interface FloatingPanelSize {
  readonly width: number;
  readonly height: number;
}

/**
 * Where the panel is and how big. Store it to restore the panel: every value stays as the user
 * left it, and the panel is shown inside the viewport without changing it.
 */
export interface FloatingPanelLayout {
  /**
   * Top-left corner of the floating panel in viewport pixels. `null`: the bottom-right corner of
   * the viewport, 16px in.
   */
  readonly position: FloatingPanelPoint | null;
  /**
   * The floating size. Docked left or right the panel takes the width; docked to the bottom it
   * takes the height.
   */
  readonly size: FloatingPanelSize;
  readonly dock: FloatingPanelDock;
  /** Collapsed to its header. */
  readonly minimized: boolean;
}

/** A box in viewport pixels. */
export interface FloatingPanelRect {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

/** The part of the viewport the panel may use, in viewport pixels. */
export interface FloatingPanelBounds {
  readonly left: number;
  readonly top: number;
  readonly right: number;
  readonly bottom: number;
}

export interface FloatingPanelLimits {
  readonly minWidth: number;
  readonly minHeight: number;
  readonly maxWidth: number;
  readonly maxHeight: number;
}

/** A side or corner the panel is resized from. */
export type FloatingPanelResizeEdge =
  | "left"
  | "right"
  | "top"
  | "bottom"
  | "bottom-left"
  | "bottom-right";

/** The 40px header and the panel's 1px top and bottom borders. */
export const FLOATING_PANEL_MINIMIZED_HEIGHT = 42;

/** Gap between the default place and the viewport corner. */
const DEFAULT_MARGIN = 16;

export const DEFAULT_FLOATING_PANEL_LAYOUT: FloatingPanelLayout = {
  position: null,
  size: { width: 380, height: 560 },
  dock: "floating",
  minimized: false,
};

/** Which sides of the box an edge moves: -1 the left or top side, 1 the right or bottom side. */
const EDGE_SIDES: Record<FloatingPanelResizeEdge, { x: -1 | 0 | 1; y: -1 | 0 | 1 }> = {
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
  top: { x: 0, y: -1 },
  bottom: { x: 0, y: 1 },
  "bottom-left": { x: -1, y: 1 },
  "bottom-right": { x: 1, y: 1 },
};

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/**
 * The limits inside the bounds: a viewport smaller than the minimum size wins over it, so the
 * panel always fits.
 */
function fittedLimits(
  limits: FloatingPanelLimits,
  bounds: FloatingPanelBounds,
): FloatingPanelLimits {
  const roomX = Math.max(0, bounds.right - bounds.left);
  const roomY = Math.max(0, bounds.bottom - bounds.top);
  const minWidth = Math.min(limits.minWidth, roomX);
  const minHeight = Math.min(limits.minHeight, roomY);
  return {
    minWidth,
    minHeight,
    maxWidth: Math.max(minWidth, Math.min(limits.maxWidth, roomX)),
    maxHeight: Math.max(minHeight, Math.min(limits.maxHeight, roomY)),
  };
}

/** The nearest box inside the bounds with the same size (the size is assumed to fit). */
function clampRect(rect: FloatingPanelRect, bounds: FloatingPanelBounds): FloatingPanelRect {
  return {
    ...rect,
    x: clamp(rect.x, bounds.left, Math.max(bounds.left, bounds.right - rect.width)),
    y: clamp(rect.y, bounds.top, Math.max(bounds.top, bounds.bottom - rect.height)),
  };
}

export function sameFloatingPanelRect(a: FloatingPanelRect, b: FloatingPanelRect): boolean {
  return a.x === b.x && a.y === b.y && a.width === b.width && a.height === b.height;
}

/** The width and height range the panel can take inside the bounds. */
export function floatingPanelSizeRange(
  limits: FloatingPanelLimits,
  bounds: FloatingPanelBounds,
): FloatingPanelLimits {
  return fittedLimits(limits, bounds);
}

/**
 * The box the panel shows for `layout` inside `bounds`. A docked panel fills its edge; a
 * minimized one is its header (at the bottom of a side dock). Sizes are kept within the limits
 * and the box inside the bounds, without changing the layout.
 */
export function floatingPanelRect(
  layout: FloatingPanelLayout,
  bounds: FloatingPanelBounds,
  limits: FloatingPanelLimits,
): FloatingPanelRect {
  const fit = fittedLimits(limits, bounds);
  const width = clamp(Math.round(layout.size.width), fit.minWidth, fit.maxWidth);
  const height = clamp(Math.round(layout.size.height), fit.minHeight, fit.maxHeight);
  const roomX = Math.max(0, bounds.right - bounds.left);
  const roomY = Math.max(0, bounds.bottom - bounds.top);
  const headerHeight = Math.min(FLOATING_PANEL_MINIMIZED_HEIGHT, roomY);

  switch (layout.dock) {
    case "left":
    case "right": {
      const x = layout.dock === "left" ? bounds.left : bounds.right - width;
      return layout.minimized
        ? { x, y: bounds.bottom - headerHeight, width, height: headerHeight }
        : { x, y: bounds.top, width, height: roomY };
    }
    case "bottom": {
      const shownHeight = layout.minimized ? headerHeight : height;
      return { x: bounds.left, y: bounds.bottom - shownHeight, width: roomX, height: shownHeight };
    }
    case "floating": {
      const shownHeight = layout.minimized ? headerHeight : height;
      const position = layout.position ?? {
        x: bounds.right - width - DEFAULT_MARGIN,
        y: bounds.bottom - shownHeight - DEFAULT_MARGIN,
      };
      return clampRect(
        { x: Math.round(position.x), y: Math.round(position.y), width, height: shownHeight },
        bounds,
      );
    }
  }
}

/**
 * The dock under `point` while the panel is dragged: an allowed edge within `distance` pixels of
 * the pointer (the nearest when two are), or `null` to keep the panel floating.
 */
export function floatingPanelDockAt(
  point: FloatingPanelPoint,
  bounds: FloatingPanelBounds,
  docks: readonly FloatingPanelDockSide[],
  distance: number,
): FloatingPanelDockSide | null {
  let best: { side: FloatingPanelDockSide; gap: number } | null = null;
  for (const side of docks) {
    const gap =
      side === "left"
        ? point.x - bounds.left
        : side === "right"
          ? bounds.right - point.x
          : bounds.bottom - point.y;
    if (gap <= distance && (best === null || gap < best.gap)) best = { side, gap };
  }
  return best === null ? null : best.side;
}

/**
 * The floating box a docked panel takes when a drag pulls it off its edge: the floating size,
 * placed so that the pointer keeps its place on the header (across the header in proportion).
 */
export function undockedFloatingPanelRect(
  shown: FloatingPanelRect,
  layout: FloatingPanelLayout,
  grab: FloatingPanelPoint,
  bounds: FloatingPanelBounds,
  limits: FloatingPanelLimits,
): FloatingPanelRect {
  const floating = floatingPanelRect(
    { ...layout, dock: "floating", position: { x: shown.x, y: shown.y } },
    bounds,
    limits,
  );
  const share = shown.width > 0 ? (grab.x - shown.x) / shown.width : 0;
  return clampRect(
    { ...floating, x: Math.round(grab.x - share * floating.width), y: shown.y },
    bounds,
  );
}

/** The box moved by the pointer's travel from `from` to `to`, kept inside the bounds. */
export function movedFloatingPanelRect(
  start: FloatingPanelRect,
  from: FloatingPanelPoint,
  to: FloatingPanelPoint,
  bounds: FloatingPanelBounds,
): FloatingPanelRect {
  return clampRect(
    {
      ...start,
      x: Math.round(start.x + to.x - from.x),
      y: Math.round(start.y + to.y - from.y),
    },
    bounds,
  );
}

/**
 * The box resized from `edge` by the pointer's travel from `from` to `to`: the opposite sides
 * stay, the size stays within the limits and the moved sides inside the bounds.
 */
export function resizedFloatingPanelRect(
  start: FloatingPanelRect,
  edge: FloatingPanelResizeEdge,
  from: FloatingPanelPoint,
  to: FloatingPanelPoint,
  bounds: FloatingPanelBounds,
  limits: FloatingPanelLimits,
): FloatingPanelRect {
  const fit = fittedLimits(limits, bounds);
  const sides = EDGE_SIDES[edge];
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  let { x, y, width, height } = start;

  if (sides.x === 1) {
    const max = Math.min(fit.maxWidth, bounds.right - start.x);
    width = clamp(Math.round(start.width + dx), Math.min(fit.minWidth, max), max);
  } else if (sides.x === -1) {
    const right = start.x + start.width;
    const max = Math.min(fit.maxWidth, right - bounds.left);
    width = clamp(Math.round(start.width - dx), Math.min(fit.minWidth, max), max);
    x = right - width;
  }

  if (sides.y === 1) {
    const max = Math.min(fit.maxHeight, bounds.bottom - start.y);
    height = clamp(Math.round(start.height + dy), Math.min(fit.minHeight, max), max);
  } else if (sides.y === -1) {
    const bottom = start.y + start.height;
    const max = Math.min(fit.maxHeight, bottom - bounds.top);
    height = clamp(Math.round(start.height - dy), Math.min(fit.minHeight, max), max);
    y = bottom - height;
  }

  return { x, y, width, height };
}

/** The layout after a resize to `rect`: a docked panel keeps the size it does not fill. */
export function resizedFloatingPanelLayout(
  layout: FloatingPanelLayout,
  rect: FloatingPanelRect,
): FloatingPanelLayout {
  switch (layout.dock) {
    case "floating":
      return {
        ...layout,
        position: { x: rect.x, y: rect.y },
        size: { width: rect.width, height: layout.minimized ? layout.size.height : rect.height },
      };
    case "left":
    case "right":
      return { ...layout, size: { width: rect.width, height: layout.size.height } };
    case "bottom":
      return { ...layout, size: { width: layout.size.width, height: rect.height } };
  }
}

/** A resize edge, and whether it is the keyboard control (a focusable separator) for its axis. */
export interface FloatingPanelResizeHandleSpec {
  readonly edge: FloatingPanelResizeEdge;
  readonly keyboard: boolean;
}

/**
 * The resize handles of a panel: a floating panel resizes from its sides and bottom corners (a
 * minimized one only in width), a docked one from its inner edge. One handle per axis takes the
 * keyboard.
 */
export function floatingPanelResizeHandles(
  dock: FloatingPanelDock,
  minimized: boolean,
): readonly FloatingPanelResizeHandleSpec[] {
  switch (dock) {
    case "floating":
      return minimized
        ? [
            { edge: "left", keyboard: false },
            { edge: "right", keyboard: true },
          ]
        : [
            { edge: "left", keyboard: false },
            { edge: "right", keyboard: true },
            { edge: "bottom", keyboard: true },
            { edge: "bottom-left", keyboard: false },
            { edge: "bottom-right", keyboard: false },
          ];
    case "left":
      return [{ edge: "right", keyboard: true }];
    case "right":
      return [{ edge: "left", keyboard: true }];
    case "bottom":
      return minimized ? [] : [{ edge: "top", keyboard: true }];
  }
}

/** The pointer travel a key press stands for on a separator, or `null` for another key. */
export function floatingPanelResizeKeyDelta(
  edge: FloatingPanelResizeEdge,
  key: string,
  step: number,
): FloatingPanelPoint | null {
  const sides = EDGE_SIDES[edge];
  // Home and End travel far enough to reach the smallest and the largest size.
  const far = 100_000;
  if (sides.y === 0) {
    switch (key) {
      case "ArrowLeft":
        return { x: -step, y: 0 };
      case "ArrowRight":
        return { x: step, y: 0 };
      case "Home":
        return { x: -sides.x * far, y: 0 };
      case "End":
        return { x: sides.x * far, y: 0 };
      default:
        return null;
    }
  }
  switch (key) {
    case "ArrowUp":
      return { x: 0, y: -step };
    case "ArrowDown":
      return { x: 0, y: step };
    case "Home":
      return { x: 0, y: -sides.y * far };
    case "End":
      return { x: 0, y: sides.y * far };
    default:
      return null;
  }
}

/** `vertical` for a side edge (it changes the width), `horizontal` for the top or bottom. */
export function floatingPanelResizeOrientation(
  edge: FloatingPanelResizeEdge,
): "vertical" | "horizontal" {
  return EDGE_SIDES[edge].y === 0 ? "vertical" : "horizontal";
}
