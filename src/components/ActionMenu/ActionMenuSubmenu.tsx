"use client";

import { useCallback, useContext, useId, useState, type ReactNode } from "react";
import { Check, ChevronRight } from "lucide-react";
import { OverlayInsetsContext } from "../../context/OverlayInsetsContext";
import { cn } from "../../utils/cn";
import { menuOptionVariants } from "../DropdownMenu/menuVariants";
import { Popover, PopoverAnchor, type PopoverContentProps } from "../Popover/Popover";
import { focusMenuStart, focusOnPointerMove } from "./actionMenuNavigation";
import {
  SUBMENU_BESIDE,
  submenuPosition,
  type ActionMenuSubmenuPosition,
} from "./actionMenuSubmenuPosition";
import type { ActionMenuSize, ActionMenuSubmenuItem } from "./actionMenuTypes";
import {
  actionMenuCheckVariants,
  actionMenuChevronVariants,
  actionMenuRowContentVariants,
  actionMenuRowLabelVariants,
  actionMenuRowTextVariants,
  actionMenuSubmenuRowVariants,
} from "./actionMenuVariants";

/** What the submenu row passes to its nested menu level. */
export interface ActionMenuSubmenuLevel {
  /** The id of the nested menu (the row's `aria-controls`), to move focus into it while open. */
  id: string;
  /** The id of the row's label, which names the nested menu. */
  labelledBy: string;
  /** Where the nested menu opens against the row (`submenuPosition`). */
  position: ActionMenuSubmenuPosition;
  /** The nested menu's popover content: measured when it mounts, to choose `position`. */
  contentRef: (content: HTMLDivElement | null) => void;
  /** ArrowLeft on a nested row: focus returns to the row and the submenu closes. */
  onCloseLevel: () => void;
  onEscapeKeyDown: NonNullable<PopoverContentProps["onEscapeKeyDown"]>;
  onCloseAutoFocus: NonNullable<PopoverContentProps["onCloseAutoFocus"]>;
  onPointerDownOutside: NonNullable<PopoverContentProps["onPointerDownOutside"]>;
  onFocusOutside: NonNullable<PopoverContentProps["onFocusOutside"]>;
}

export interface ActionMenuSubmenuProps {
  item: ActionMenuSubmenuItem;
  size: ActionMenuSize;
  /** The menu level has checkbox or radio rows, so the row keeps the check column. */
  checkColumn: boolean;
  open: boolean;
  /** Opens the submenu with focus on its first row (click, Enter, Space, ArrowRight). */
  onOpen: () => void;
  /** Closes the submenu (Esc, or a pointer down outside every menu level). */
  onClose: () => void;
  /** The pointer moved over the row: the menu level opens this submenu, focus stays on the row. */
  onHover: () => void;
  /** Renders the nested menu level (`ActionMenuItems`) with the row's wiring. */
  children: (level: ActionMenuSubmenuLevel) => ReactNode;
}

/**
 * A row that opens a nested menu to its right (to its left when only that side has room, over
 * the menu under the row when neither side has room, as on a phone). Hover opens it and keeps
 * focus on the row; click, Enter, Space and ArrowRight open it with focus on its first row, or
 * move focus into it when it is already open. Esc, ArrowLeft (handled by the nested level) and a
 * pointer down outside close it, and focus returns to the row. Moving to another row closes it
 * (the menu level decides).
 */
export function ActionMenuSubmenu({
  item,
  size,
  checkColumn,
  open,
  onOpen,
  onClose,
  onHover,
  children,
}: ActionMenuSubmenuProps) {
  const rowId = useId();
  const labelId = useId();
  const contentId = useId();
  const insets = useContext(OverlayInsetsContext);
  const [position, setPosition] = useState<ActionMenuSubmenuPosition>(SUBMENU_BESIDE);

  /**
   * The nested menu mounted (each time it opens), before it is placed and painted: its width
   * and the row's edges choose where it opens, so it never runs past the viewport's edge.
   */
  const placeContent = useCallback(
    (content: HTMLDivElement | null) => {
      const row = document.getElementById(rowId);
      if (content === null || row === null) return;
      const { left, right } = row.getBoundingClientRect();
      setPosition(
        submenuPosition({ left, right }, content.offsetWidth, {
          left: insets.left ?? 0,
          right: document.documentElement.clientWidth - (insets.right ?? 0),
        }),
      );
    },
    [rowId, insets],
  );

  /** Focuses the row, unless the menu level it is on is closing too (the whole menu closed). */
  const focusRow = () => {
    const row = document.getElementById(rowId);
    if (row?.closest('[role="menu"]')?.getAttribute("data-state") === "open") row.focus();
  };

  const enter = () => {
    if (item.disabled) return;
    const content = open ? document.getElementById(contentId) : null;
    if (content !== null) focusMenuStart(content, "first");
    else onOpen();
  };

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        if (!next) onClose();
      }}
    >
      <PopoverAnchor asChild>
        <button
          id={rowId}
          type="button"
          role="menuitem"
          aria-haspopup="menu"
          aria-expanded={open}
          aria-controls={open ? contentId : undefined}
          aria-labelledby={labelId}
          tabIndex={-1}
          disabled={item.disabled}
          aria-disabled={item.disabled ? true : undefined}
          data-action-menu-item=""
          className={cn(
            menuOptionVariants({ size, itemAppearance: "list", selected: false }),
            actionMenuSubmenuRowVariants({ open }),
          )}
          onPointerMove={(event) => {
            focusOnPointerMove(event);
            if (event.pointerType === "mouse" && !item.disabled) onHover();
          }}
          onClick={enter}
          onKeyDown={(event) => {
            if (event.key !== "ArrowRight") return;
            event.preventDefault();
            enter();
          }}
        >
          <span className={actionMenuRowContentVariants()}>
            {checkColumn ? (
              <Check
                aria-hidden="true"
                size={14}
                className={actionMenuCheckVariants({ checked: false })}
              />
            ) : null}
            {item.icon ? (
              <span aria-hidden="true" className="flex shrink-0">
                {item.icon}
              </span>
            ) : null}
            <span className={actionMenuRowTextVariants()}>
              <span id={labelId} data-action-menu-label="" className={actionMenuRowLabelVariants()}>
                {item.label}
              </span>
            </span>
          </span>
          <ChevronRight aria-hidden="true" size={14} className={actionMenuChevronVariants()} />
        </button>
      </PopoverAnchor>
      {children({
        id: contentId,
        labelledBy: labelId,
        position,
        contentRef: placeContent,
        // Focus returns to the row at once, not after the submenu's exit animation.
        onCloseLevel: () => {
          focusRow();
          onClose();
        },
        onEscapeKeyDown: () => focusRow(),
        onCloseAutoFocus: (event) => {
          event.preventDefault();
          // Focus left with the removed submenu returns to this row. A pointer that moved to
          // another row, or a row that closed the whole menu, already moved focus.
          const active = document.activeElement;
          if (active === null || active === document.body) focusRow();
        },
        onPointerDownOutside: (event) => {
          // A click on this row keeps the submenu open (the row's click opens it).
          const target = event.target;
          const row = document.getElementById(rowId);
          if (target instanceof Node && row !== null && row.contains(target)) {
            event.preventDefault();
          }
        },
        // Focus follows the pointer over the parent rows; the menu level closes the submenu
        // on its own terms (after a short delay for a pointer on its way into the submenu).
        onFocusOutside: (event) => event.preventDefault(),
      })}
    </Popover>
  );
}
