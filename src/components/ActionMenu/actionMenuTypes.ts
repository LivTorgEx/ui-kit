import type { ReactNode } from "react";

export type ActionMenuTone = "default" | "danger";
export type ActionMenuSize = "default" | "compact";
export type ActionMenuAlign = "start" | "center" | "end";
/** The side of the trigger the menu opens on; "right" for fly-outs next to a vertical toolbar. */
export type ActionMenuSide = "top" | "right" | "bottom" | "left";

/**
 * Trailing favourite star of a row. It is a separate control: toggling it neither runs the row
 * nor closes the menu. It shows on hover and focus, and always while `active`. Keyboard:
 * ArrowRight on the row moves to its star, ArrowLeft back to the row.
 */
export interface ActionMenuFavorite {
  /** The row is a favourite: the star is filled and always visible. */
  active: boolean;
  /** Called with the new state. */
  onToggle: (active: boolean) => void;
  /** Accessible name of the star. Defaults to "Favorite". */
  label?: string;
}

/** Fields every selectable row (action, checkbox, radio, toggle) shares. */
interface ActionMenuSelectableItemBase {
  id: string;
  label: ReactNode;
  icon?: ReactNode;
  disabled?: boolean;
  /**
   * Keyboard shortcut shown at the row's end as `Kbd` keys, written as keys joined by "+", for
   * example "Alt+I", "Ctrl+Alt+Q" or "Shift+Down". It is shown only; register the key itself
   * with `useHotkey`.
   */
  shortcut?: string;
  /** Second line under the label, for example the current value or why the row is disabled. */
  description?: ReactNode;
  /** Keeps the menu open after the row runs, for example a list of display toggles. */
  keepOpen?: boolean;
  favorite?: ActionMenuFavorite;
}

/**
 * Moves focus to the menu trigger, closes the menu and runs `onSelect`, so a dialog that
 * `onSelect` opens returns focus to the trigger. Confirm destructive actions inside `onSelect`.
 * With `keepOpen` the menu stays open and focus stays on the row.
 */
export interface ActionMenuActionItem extends ActionMenuSelectableItemBase {
  kind: "action";
  tone?: ActionMenuTone;
  onSelect: () => void;
}

/** Navigates through the `LinkProvider` component, or a new tab when `external`. */
export interface ActionMenuLinkItem {
  kind: "link";
  id: string;
  label: ReactNode;
  icon?: ReactNode;
  href: string;
  external?: boolean;
}

/** A row with a check mark while `checked` (`menuitemcheckbox`). */
export interface ActionMenuCheckboxItem extends ActionMenuSelectableItemBase {
  kind: "checkbox";
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
}

/**
 * One choice of a group (`menuitemradio`): consecutive radio rows form one group, labelled by a
 * `label` entry right before them. Choosing the checked row changes nothing. For a menu that is
 * only one list of choices, use `DropdownMenu`.
 */
export interface ActionMenuRadioItem extends ActionMenuSelectableItemBase {
  kind: "radio";
  checked: boolean;
  onSelect: () => void;
}

/** An on/off row drawn as a switch at the row's end (`menuitemcheckbox`). */
export interface ActionMenuToggleItem extends ActionMenuSelectableItemBase {
  kind: "toggle";
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
}

/**
 * A row that opens a nested menu to its right: on hover, click, Enter, Space or ArrowRight.
 * ArrowLeft or Esc closes it and returns focus to the row.
 */
export interface ActionMenuSubmenuItem {
  kind: "submenu";
  id: string;
  label: ReactNode;
  icon?: ReactNode;
  disabled?: boolean;
  items: readonly ActionMenuEntry[];
}

export interface ActionMenuSeparatorItem {
  kind: "separator";
  id: string;
}

/** Non-interactive heading above a group of items. */
export interface ActionMenuLabelItem {
  kind: "label";
  id: string;
  label: ReactNode;
}

export type ActionMenuEntry =
  | ActionMenuActionItem
  | ActionMenuLinkItem
  | ActionMenuCheckboxItem
  | ActionMenuRadioItem
  | ActionMenuToggleItem
  | ActionMenuSubmenuItem
  | ActionMenuSeparatorItem
  | ActionMenuLabelItem;

/** The rows that run something when chosen. */
export type ActionMenuSelectableItem =
  | ActionMenuActionItem
  | ActionMenuCheckboxItem
  | ActionMenuRadioItem
  | ActionMenuToggleItem;

/** Where focus goes when a menu opens: an edge item, the menu itself, or nowhere (hover). */
export type ActionMenuInitialFocus = "first" | "last" | "menu" | "none";
