"use client";

import { useRef, useState, type KeyboardEvent, type MouseEvent, type ReactElement } from "react";
import { Ellipsis } from "lucide-react";
import { Button } from "../Button/Button";
import { Popover, PopoverTrigger } from "../Popover/Popover";
import { ActionMenuItems } from "./ActionMenuItems";
import type {
  ActionMenuAlign,
  ActionMenuEntry,
  ActionMenuSide,
  ActionMenuSize,
} from "./actionMenuTypes";

export type {
  ActionMenuActionItem,
  ActionMenuAlign,
  ActionMenuCheckboxItem,
  ActionMenuEntry,
  ActionMenuFavorite,
  ActionMenuLabelItem,
  ActionMenuLinkItem,
  ActionMenuRadioItem,
  ActionMenuSeparatorItem,
  ActionMenuSide,
  ActionMenuSize,
  ActionMenuSubmenuItem,
  ActionMenuToggleItem,
  ActionMenuTone,
} from "./actionMenuTypes";

export interface ActionMenuProps {
  items: readonly ActionMenuEntry[];
  /** Accessible name of the menu and of the default trigger button. */
  label: string;
  /**
   * Custom trigger. It must be a single element that accepts a ref and event handlers, such as
   * `Button`. The default is an icon button with `label` as its accessible name.
   */
  renderTrigger?: (state: { open: boolean }) => ReactElement;
  align?: ActionMenuAlign;
  /** The side of the trigger the menu opens on. Defaults to "bottom"; "right" for fly-outs. */
  side?: ActionMenuSide;
  size?: ActionMenuSize;
  /** Screen-reader suffix for external link items. */
  externalLabel?: string;
}

/**
 * Button-triggered menu of row or page actions (not a value selector; see `DropdownMenu`).
 * Rows are actions, links, checkboxes, radio groups, toggles (switch rows) and submenus, with
 * optional icons, descriptions, shortcut keys and favourite stars; `keepOpen` rows leave the
 * menu open.
 *
 * Keyboard: Enter, Space or ArrowDown opens and focuses the first item, ArrowUp the last.
 * Inside the menu, ArrowUp/ArrowDown move (wrapping), Home/End jump, typing a letter moves to
 * the next matching item, Enter or Space activates, ArrowRight opens a submenu (or moves to a
 * row's star), ArrowLeft or Esc closes a submenu, and Esc or Tab closes the menu and returns
 * focus to the trigger. Disabled items are skipped. Clicks inside the menu do not bubble to
 * parents such as clickable table rows.
 */
export function ActionMenu({
  items,
  label,
  renderTrigger,
  align = "end",
  side = "bottom",
  size = "default",
  externalLabel = "(opens in new tab)",
}: ActionMenuProps) {
  const [open, setOpen] = useState(false);
  const [initialFocus, setInitialFocus] = useState<"first" | "last">("first");
  const triggerRef = useRef<HTMLButtonElement>(null);

  const changeOpen = (next: boolean) => {
    if (!next) setInitialFocus("first");
    setOpen(next);
  };

  const onTriggerKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    event.preventDefault();
    setInitialFocus(event.key === "ArrowUp" ? "last" : "first");
    setOpen(true);
  };

  const trigger = renderTrigger ? (
    renderTrigger({ open })
  ) : (
    <Button
      type="button"
      variant="icon-ghost"
      aria-label={label}
      onClick={(event: MouseEvent<HTMLButtonElement>) => event.stopPropagation()}
    >
      <Ellipsis aria-hidden="true" size={16} />
    </Button>
  );

  return (
    <Popover open={open} onOpenChange={changeOpen}>
      <PopoverTrigger ref={triggerRef} asChild aria-haspopup="menu" onKeyDown={onTriggerKeyDown}>
        {trigger}
      </PopoverTrigger>
      <ActionMenuItems
        items={items}
        label={label}
        size={size}
        externalLabel={externalLabel}
        side={side}
        align={align}
        initialFocus={initialFocus}
        onCloseMenu={() => changeOpen(false)}
        // Focus moves to the trigger before the menu closes, so a dialog that the row opens
        // returns focus there instead of to the removed row.
        onReturnFocus={() => triggerRef.current?.focus()}
        onCloseAutoFocus={(event) => {
          // A row already focused the trigger, and what it opened (for example a dialog) may
          // have taken focus since; keep focus where it is. Otherwise the popover returns
          // focus to the trigger.
          const active = document.activeElement;
          if (active instanceof HTMLElement && active !== document.body) event.preventDefault();
        }}
      />
    </Popover>
  );
}
