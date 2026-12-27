import type { KeyboardEvent } from "react";

/**
 * A menu chip is `[data-timeframe-column="option"]`; its star or remove button is
 * `[data-timeframe-column="action"]`; the search field is `[data-timeframe-search]`.
 */
const COLUMN_ATTRIBUTE = "data-timeframe-column";
const CHIP_SELECTOR = `[${COLUMN_ATTRIBUTE}="option"]:not(:disabled)`;
const SEARCH_SELECTOR = "[data-timeframe-search]";

/** The box of a chip on screen, in px. */
export interface TimeframeChipBox {
  top: number;
  left: number;
  width: number;
  height: number;
}

/**
 * The chip one row below (`1`) or above (`-1`) chip `from`: in the nearest row in that
 * direction, the chip whose centre is closest to the centre of `from`. `null` at the last or
 * first row. Chips whose tops differ by less than half a chip height share a row.
 */
export function verticalChipNeighbour(
  boxes: readonly TimeframeChipBox[],
  from: number,
  direction: 1 | -1,
): number | null {
  const origin = boxes[from];
  if (!origin) return null;
  const tolerance = origin.height / 2;
  const distance = (box: TimeframeChipBox) =>
    Math.abs(box.left + box.width / 2 - (origin.left + origin.width / 2));

  // The top of the nearest row in `direction`.
  let rowTop: number | null = null;
  for (const box of boxes) {
    if ((box.top - origin.top) * direction <= tolerance) continue;
    if (rowTop === null || (box.top - rowTop) * direction < 0) rowTop = box.top;
  }
  if (rowTop === null) return null;

  let best: number | null = null;
  let bestDistance = Infinity;
  for (let index = 0; index < boxes.length; index += 1) {
    const box = boxes[index];
    if (Math.abs(box.top - rowTop) > tolerance) continue;
    if (distance(box) < bestDistance) {
      best = index;
      bestDistance = distance(box);
    }
  }
  return best;
}

function chips(menu: HTMLElement): HTMLElement[] {
  return Array.from(menu.querySelectorAll<HTMLElement>(CHIP_SELECTOR));
}

/** Focuses the search field, else the current entry's chip, else the first chip. */
export function focusTimeframeMenuStart(menu: HTMLElement) {
  const search = menu.querySelector<HTMLInputElement>(SEARCH_SELECTOR);
  if (search) {
    search.focus();
    // A search opened with typed text keeps typing at its end.
    search.setSelectionRange(search.value.length, search.value.length);
    return;
  }
  const buttons = chips(menu);
  const current = buttons.find((button) => button.getAttribute("aria-current") === "true");
  (current ?? buttons[0])?.focus();
}

/** Focuses the first chip (ArrowDown in the search field). */
export function focusFirstTimeframeChip(menu: HTMLElement) {
  chips(menu)[0]?.focus();
}

/**
 * Chip keys: ArrowLeft/ArrowRight move to the previous/next chip (wrapping), ArrowUp/ArrowDown
 * to the chip above/below (ArrowUp from the first row returns to the search field), Home/End to
 * the first/last chip. Enter and Space activate the focused button natively.
 */
export function onTimeframeMenuKeyDown(event: KeyboardEvent<HTMLElement>) {
  const target = event.target;
  if (!(target instanceof HTMLElement)) return;
  if (target.getAttribute(COLUMN_ATTRIBUTE) !== "option") return;

  const buttons = chips(event.currentTarget);
  const index = buttons.indexOf(target);
  if (index < 0) return;
  let next: HTMLElement | null | undefined;

  switch (event.key) {
    case "ArrowRight":
      next = buttons[(index + 1) % buttons.length];
      break;
    case "ArrowLeft":
      next = buttons[index === 0 ? buttons.length - 1 : index - 1];
      break;
    case "ArrowDown":
    case "ArrowUp": {
      const direction = event.key === "ArrowDown" ? 1 : -1;
      const boxes = buttons.map((button) => button.getBoundingClientRect());
      const neighbour = verticalChipNeighbour(boxes, index, direction);
      next =
        neighbour === null
          ? direction === -1
            ? event.currentTarget.querySelector<HTMLElement>(SEARCH_SELECTOR)
            : null
          : buttons[neighbour];
      break;
    }
    case "Home":
      next = buttons[0];
      break;
    case "End":
      next = buttons[buttons.length - 1];
      break;
    default:
      return;
  }

  event.preventDefault();
  next?.focus();
}
