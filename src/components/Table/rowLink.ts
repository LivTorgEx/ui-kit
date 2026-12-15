import type { MouseEvent as ReactMouseEvent } from "react";

/** Elements that handle their own clicks; a click on or inside one never opens the row link. */
const INTERACTIVE_SELECTOR = [
  "a[href]",
  "button",
  "input",
  "select",
  "textarea",
  "label",
  "summary",
  "dialog",
  "[contenteditable]:not([contenteditable='false'])",
  "[role='button']",
  "[role='link']",
  "[role='checkbox']",
  "[role='radio']",
  "[role='switch']",
  "[role='tab']",
  "[role='menuitem']",
  "[role='option']",
  "[role='dialog']",
  "[role='alertdialog']",
].join(", ");

/**
 * True when a click on the row should open its link: the click is on the row itself (not in a
 * portal), not on an interactive descendant, and does not end a text selection.
 */
export function isRowLinkClick(event: ReactMouseEvent<HTMLTableRowElement>): boolean {
  const row = event.currentTarget;
  const target = event.target;
  if (event.defaultPrevented || !(target instanceof Element) || !row.contains(target)) return false;

  const interactive = target.closest(INTERACTIVE_SELECTOR);
  if (interactive !== null && row.contains(interactive)) return false;

  const selection = window.getSelection();
  return selection === null || selection.isCollapsed || selection.toString().trim() === "";
}

/** Clicks the row link with the same modifier keys, so Ctrl/Cmd-click opens a new tab. */
export function followRowLink(
  link: HTMLAnchorElement,
  event: ReactMouseEvent<HTMLTableRowElement>,
): void {
  link.dispatchEvent(
    new MouseEvent("click", {
      bubbles: true,
      cancelable: true,
      view: window,
      button: 0,
      ctrlKey: event.ctrlKey,
      metaKey: event.metaKey,
      shiftKey: event.shiftKey,
      altKey: event.altKey,
    }),
  );
}
