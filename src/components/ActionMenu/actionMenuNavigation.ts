import type { KeyboardEvent, PointerEvent } from "react";
import type { ActionMenuInitialFocus } from "./actionMenuTypes";

/**
 * Parts of a menu: every focusable row is `[data-action-menu-item]`; a row with a favourite star
 * is wrapped in `[data-action-menu-row]` with the star `[data-action-menu-star]`; the row's text
 * for typeahead is `[data-action-menu-label]`.
 */
export const MENU_ITEM_ATTRIBUTE = "data-action-menu-item";
export const MENU_ROW_ATTRIBUTE = "data-action-menu-row";
export const MENU_STAR_ATTRIBUTE = "data-action-menu-star";
export const MENU_LABEL_ATTRIBUTE = "data-action-menu-label";

const ENABLED_ITEM_SELECTOR = `[${MENU_ITEM_ATTRIBUTE}]:not([aria-disabled="true"])`;
const TYPEAHEAD_RESET_MS = 500;

/** Typeahead state of one menu level. */
export interface MenuTypeahead {
  query: string;
  lastKeyAt: number;
}

/**
 * What a key did: focus moved to another row, the menu should close (Tab), the level should
 * close (ArrowLeft on a row of a submenu), or nothing for the caller to do.
 */
export type MenuKeyResult = "moved" | "close" | "back" | "none";

/** The enabled rows of one menu level, in order. Submenus render in their own portal. */
export function enabledMenuItems(menu: HTMLElement): HTMLElement[] {
  return Array.from(menu.querySelectorAll<HTMLElement>(ENABLED_ITEM_SELECTOR));
}

/** Moves focus into a menu that just opened. */
export function focusMenuStart(menu: HTMLElement, focus: ActionMenuInitialFocus) {
  switch (focus) {
    case "none":
      return;
    case "menu":
      menu.focus();
      return;
    case "first":
    case "last": {
      const list = enabledMenuItems(menu);
      const target = focus === "first" ? list[0] : list[list.length - 1];
      if (target) target.focus();
      else menu.focus();
      return;
    }
  }
}

/** Rows follow the mouse, so the keyboard continues from the row under the pointer. */
export function focusOnPointerMove(event: PointerEvent<HTMLElement>) {
  if (event.pointerType === "mouse" && document.activeElement !== event.currentTarget) {
    event.currentTarget.focus();
  }
}

/** The other part (row or star) of the row `element` belongs to. */
function rowPart(element: HTMLElement, attribute: string): HTMLElement | null {
  return (
    element.closest(`[${MENU_ROW_ATTRIBUTE}]`)?.querySelector<HTMLElement>(`[${attribute}]`) ?? null
  );
}

/** The row the focused element belongs to: the row itself, or the row of a focused star. */
function focusedRow(active: Element | null): HTMLElement | null {
  if (!(active instanceof HTMLElement)) return null;
  if (active.hasAttribute(MENU_ITEM_ATTRIBUTE)) return active;
  if (active.hasAttribute(MENU_STAR_ATTRIBUTE)) return rowPart(active, MENU_ITEM_ATTRIBUTE);
  return null;
}

function rowText(item: HTMLElement): string {
  const label = item.querySelector(`[${MENU_LABEL_ATTRIBUTE}]`);
  return (label?.textContent ?? item.textContent ?? "").trim().toLowerCase();
}

function focusByTypeahead(
  typeahead: MenuTypeahead,
  key: string,
  timeStamp: number,
  list: HTMLElement[],
  current: number,
): boolean {
  if (timeStamp - typeahead.lastKeyAt > TYPEAHEAD_RESET_MS) typeahead.query = "";
  typeahead.lastKeyAt = timeStamp;
  typeahead.query += key.toLowerCase();
  // A single letter moves past the current item; a longer query may stay on it.
  const start = typeahead.query.length === 1 ? current + 1 : Math.max(current, 0);
  for (let offset = 0; offset < list.length; offset += 1) {
    const item = list[(start + offset) % list.length];
    if (rowText(item).startsWith(typeahead.query)) {
      item.focus();
      return true;
    }
  }
  return false;
}

/**
 * The keys every menu level shares: ArrowUp/ArrowDown move (wrapping), Home/End jump, a letter
 * moves to the next row starting with it, ArrowRight/ArrowLeft move between a row and its star,
 * Space activates a link, Tab asks to close the menu, and ArrowLeft on a row asks to close the
 * level. Disabled rows are skipped. Keys a row already handled (`defaultPrevented`) are left.
 */
export function handleMenuKeyDown(
  event: KeyboardEvent<HTMLElement>,
  typeahead: MenuTypeahead,
): MenuKeyResult {
  if (event.defaultPrevented) return "none";
  const target = event.target;
  const list = enabledMenuItems(event.currentTarget);
  const row = focusedRow(document.activeElement);
  const current = row === null ? -1 : list.indexOf(row);

  switch (event.key) {
    case "ArrowDown":
      event.preventDefault();
      list[current < 0 ? 0 : (current + 1) % list.length]?.focus();
      return "moved";
    case "ArrowUp":
      event.preventDefault();
      list[current <= 0 ? list.length - 1 : current - 1]?.focus();
      return "moved";
    case "Home":
      event.preventDefault();
      list[0]?.focus();
      return "moved";
    case "End":
      event.preventDefault();
      list[list.length - 1]?.focus();
      return "moved";
    case "ArrowRight": {
      if (!(target instanceof HTMLElement) || !target.hasAttribute(MENU_ITEM_ATTRIBUTE)) {
        return "none";
      }
      const star = rowPart(target, MENU_STAR_ATTRIBUTE);
      if (star === null) return "none";
      event.preventDefault();
      star.focus();
      return "none";
    }
    case "ArrowLeft":
      if (target instanceof HTMLElement && target.hasAttribute(MENU_STAR_ATTRIBUTE)) {
        event.preventDefault();
        rowPart(target, MENU_ITEM_ATTRIBUTE)?.focus();
        return "none";
      }
      return "back";
    case "Tab":
      event.preventDefault();
      return "close";
    case " ":
      // Buttons activate on Space natively; links do not.
      if (target instanceof HTMLAnchorElement) {
        event.preventDefault();
        target.click();
      }
      return "none";
  }

  if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
    return focusByTypeahead(typeahead, event.key, event.timeStamp, list, current)
      ? "moved"
      : "none";
  }
  return "none";
}
