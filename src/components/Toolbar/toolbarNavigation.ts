import type { ToolbarOrientation } from "./toolbarVariants";

/*
 * Toolbar keyboard model (WAI-ARIA toolbar pattern). The toolbar is one Tab stop: arrow keys along
 * its orientation (Left/Right, or Up/Down when vertical) move focus to the previous or next item,
 * wrapping, and Home/End to the first or last item. Tab and Shift+Tab leave the toolbar; Tab back
 * into it returns to the item that had focus last.
 *
 * Items are the enabled, visible elements that Tab would reach, so any kit control is an item
 * without a wrapper: a `GroupButton` counts once (through its selected option) and keeps its own
 * arrow keys, and text fields, selects and sliders keep the arrow keys for their value. A handler
 * that calls `preventDefault` on a key (a menu trigger opening on ArrowDown) keeps that key too.
 *
 * Plain DOM logic: `Toolbar` calls these from its React handlers.
 */

/** Focus memory of one toolbar. `Toolbar` keeps it in a ref; the handlers update it. */
export interface ToolbarFocusState {
  /** The item that had focus last; Tab back into the toolbar returns to it. */
  lastItem: HTMLElement | null;
  /** True while Tab moves focus to the first or last item on its way out of the toolbar. */
  leaving: boolean;
  /**
   * True after a pointer press inside the toolbar, until the focus it causes or its click (a
   * press that moves no focus, such as a button click in Safari, ends with the click).
   */
  pointerPressed: boolean;
}

/** The fields of a keyboard event the toolbar reads (React and DOM events both fit). */
export interface ToolbarKeyEvent {
  readonly key: string;
  readonly shiftKey: boolean;
  readonly altKey: boolean;
  readonly ctrlKey: boolean;
  readonly metaKey: boolean;
  readonly target: EventTarget | null;
  readonly defaultPrevented: boolean;
  preventDefault(): void;
}

export type ToolbarMove = "previous" | "next" | "first" | "last";

const ITEM_SELECTOR = [
  "button",
  "a[href]",
  'input:not([type="hidden"])',
  "select",
  "textarea",
  "[tabindex]",
].join(", ");

/** Input types that do nothing with arrow keys, so the toolbar may use them. */
const ARROW_FREE_INPUT_TYPES = new Set([
  "button",
  "checkbox",
  "color",
  "file",
  "image",
  "reset",
  "submit",
]);

export function createToolbarFocusState(): ToolbarFocusState {
  return { lastItem: null, leaving: false, pointerPressed: false };
}

/** The toolbar's items in DOM order: enabled, rendered and reachable with Tab. */
export function toolbarItems(toolbar: HTMLElement): HTMLElement[] {
  return Array.from(toolbar.querySelectorAll<HTMLElement>(ITEM_SELECTOR)).filter(
    (element) =>
      element.tabIndex >= 0 && !element.matches(":disabled") && element.getClientRects().length > 0,
  );
}

/** True when the element uses the arrow, Home and End keys itself (text entry, select, slider). */
export function ownsArrowKeys(element: HTMLElement): boolean {
  if (element.isContentEditable) return true;
  if (element instanceof HTMLTextAreaElement || element instanceof HTMLSelectElement) return true;
  if (element instanceof HTMLInputElement) return !ARROW_FREE_INPUT_TYPES.has(element.type);
  return false;
}

/** The move a key makes in a toolbar of this orientation, or `null` for other keys. */
export function toolbarMove(key: string, orientation: ToolbarOrientation): ToolbarMove | null {
  switch (key) {
    case "ArrowRight":
      return orientation === "horizontal" ? "next" : null;
    case "ArrowLeft":
      return orientation === "horizontal" ? "previous" : null;
    case "ArrowDown":
      return orientation === "vertical" ? "next" : null;
    case "ArrowUp":
      return orientation === "vertical" ? "previous" : null;
    case "Home":
      return "first";
    case "End":
      return "last";
    default:
      return null;
  }
}

/** Index of the item a move focuses (wrapping); `current` is -1 when no item has focus. */
export function toolbarMoveIndex(move: ToolbarMove, current: number, count: number): number {
  switch (move) {
    case "next":
      return (current + 1) % count;
    case "previous":
      return current <= 0 ? count - 1 : current - 1;
    case "first":
      return 0;
    case "last":
      return count - 1;
  }
}

/**
 * Tab leaves the toolbar: focus first moves to the last item (the first for Shift+Tab), and the
 * browser's own Tab then continues from there past the toolbar.
 */
function leaveOnTab(
  toolbar: HTMLElement,
  state: ToolbarFocusState,
  target: HTMLElement,
  backwards: boolean,
) {
  const items = toolbarItems(toolbar);
  const edge = backwards ? items[0] : items[items.length - 1];
  if (edge === undefined) return;
  state.lastItem = target;
  if (edge.contains(target)) return;
  state.leaving = true;
  edge.focus();
}

export function handleToolbarKeyDown(
  toolbar: HTMLElement,
  orientation: ToolbarOrientation,
  state: ToolbarFocusState,
  event: ToolbarKeyEvent,
): void {
  const { target } = event;
  // Keys from portaled content (an open menu) bubble through React but are not the toolbar's.
  if (!(target instanceof HTMLElement) || !toolbar.contains(target)) return;
  state.pointerPressed = false;
  if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;

  if (event.key === "Tab") {
    leaveOnTab(toolbar, state, target, event.shiftKey);
    return;
  }
  if (ownsArrowKeys(target)) return;

  const move = toolbarMove(event.key, orientation);
  if (move === null) return;
  const items = toolbarItems(toolbar);
  const current = items.findIndex((item) => item.contains(target));
  const next = items[toolbarMoveIndex(move, current, items.length)];
  if (next === undefined) return;

  event.preventDefault();
  next.focus();
}

/**
 * Tab and Shift+Tab enter the toolbar at its first or last item; send that focus on to the item
 * that had focus last. Focus placed on another item (by a script) stays where it is.
 */
function restoreLastItem(
  toolbar: HTMLElement,
  lastItem: HTMLElement | null,
  target: HTMLElement,
): boolean {
  if (lastItem === null || lastItem === target) return false;
  const items = toolbarItems(toolbar);
  if (items.length === 0) return false;
  const entryItem = target === items[0] || target === items[items.length - 1];
  if (!entryItem || !items.includes(lastItem)) return false;
  lastItem.focus();
  return true;
}

export function handleToolbarFocus(
  toolbar: HTMLElement,
  state: ToolbarFocusState,
  target: EventTarget | null,
  relatedTarget: EventTarget | null,
): void {
  if (!(target instanceof HTMLElement) || !toolbar.contains(target)) return;
  // A click or tap focuses the item under the pointer; only keyboard entry is redirected.
  const fromPointer = state.pointerPressed;
  state.pointerPressed = false;
  const entering = !(relatedTarget instanceof Node && toolbar.contains(relatedTarget));
  if (entering && !fromPointer && restoreLastItem(toolbar, state.lastItem, target)) return;
  if (!state.leaving) state.lastItem = target;
}

export function handleToolbarBlur(
  toolbar: HTMLElement,
  state: ToolbarFocusState,
  relatedTarget: EventTarget | null,
): void {
  if (relatedTarget instanceof Node && toolbar.contains(relatedTarget)) return;
  state.leaving = false;
}

export function handleToolbarPointerDown(
  toolbar: HTMLElement,
  state: ToolbarFocusState,
  target: EventTarget | null,
): void {
  if (target instanceof Node && toolbar.contains(target)) state.pointerPressed = true;
}

/** The click ends the pointer press, so a later keyboard entry is redirected again. */
export function handleToolbarClick(state: ToolbarFocusState): void {
  state.pointerPressed = false;
}
