import type { KeyboardEvent } from "react";

/**
 * A menu row is `[data-timeframe-row]`; its timeframe button is
 * `[data-timeframe-column="option"]` and its favorite star `[data-timeframe-column="star"]`.
 */
const ROW_SELECTOR = "[data-timeframe-row]";
const COLUMN_ATTRIBUTE = "data-timeframe-column";

function columnButtons(menu: HTMLElement, column: string): HTMLElement[] {
  return Array.from(
    menu.querySelectorAll<HTMLElement>(`[${COLUMN_ATTRIBUTE}="${column}"]:not(:disabled)`),
  );
}

/** Focuses the current timeframe's row button, or the first row button. */
export function focusCurrentTimeframe(menu: HTMLElement) {
  const buttons = columnButtons(menu, "option");
  const current = buttons.find((button) => button.getAttribute("aria-current") === "true");
  (current ?? buttons[0])?.focus();
}

/**
 * Menu keys: ArrowUp/ArrowDown move to the previous/next row in the same column (wrapping),
 * Home/End to the first/last row, and ArrowLeft/ArrowRight between a row's timeframe button
 * and its star. Enter and Space activate the focused button natively.
 */
export function onTimeframeMenuKeyDown(event: KeyboardEvent<HTMLElement>) {
  const target = event.target;
  if (!(target instanceof HTMLElement)) return;
  const column = target.getAttribute(COLUMN_ATTRIBUTE);
  if (column === null) return;

  const buttons = columnButtons(event.currentTarget, column);
  const index = buttons.indexOf(target);
  let next: HTMLElement | null | undefined;

  switch (event.key) {
    case "ArrowDown":
      next = buttons[(index + 1) % buttons.length];
      break;
    case "ArrowUp":
      next = buttons[index <= 0 ? buttons.length - 1 : index - 1];
      break;
    case "Home":
      next = buttons[0];
      break;
    case "End":
      next = buttons[buttons.length - 1];
      break;
    case "ArrowLeft":
    case "ArrowRight":
      next = target
        .closest(ROW_SELECTOR)
        ?.querySelector<HTMLElement>(
          `[${COLUMN_ATTRIBUTE}="${column === "option" ? "star" : "option"}"]`,
        );
      break;
    default:
      return;
  }

  event.preventDefault();
  next?.focus();
}
