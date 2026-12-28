"use client";

import { memo, useCallback, type ReactNode } from "react";
import { Check } from "lucide-react";
import { useLinkComponent } from "../../hooks/useLinkComponent";
import { menuOptionVariants } from "../DropdownMenu/menuVariants";
import { InjectedLink } from "../Link/InjectedLink";
import { ActionMenuItem } from "./ActionMenuItem";
import { ActionMenuSubmenu, type ActionMenuSubmenuLevel } from "./ActionMenuSubmenu";
import { actionMenuBlocks, hasCheckColumn } from "./actionMenuBlocks";
import { focusOnPointerMove } from "./actionMenuNavigation";
import type { ActionMenuEntry, ActionMenuSize, ActionMenuSubmenuItem } from "./actionMenuTypes";
import {
  actionMenuCheckVariants,
  actionMenuGroupVariants,
  actionMenuLabelVariants,
  actionMenuRowContentVariants,
  actionMenuRowLabelVariants,
  actionMenuSeparatorVariants,
} from "./actionMenuVariants";

export interface ActionMenuRowsProps {
  items: readonly ActionMenuEntry[];
  size: ActionMenuSize;
  /** Screen-reader suffix for external link items. */
  externalLabel: string;
  /** The menu level's id; its label entries' ids (which name their radio groups) start with it. */
  levelId: string;
  /** The id of the submenu row whose submenu is open, or `null`. */
  openSubmenuId: string | null;
  /** The pointer moved over a row: the submenu row's id, or `null` for any other row. */
  onHoverRow: (submenuId: string | null) => void;
  /** Runs a row's handler; the menu closes first unless `keepOpen` is true. */
  onRun: (keepOpen: boolean, handler: () => void) => void;
  /** Closes the whole menu (a link row was chosen). */
  onCloseMenu: () => void;
  /** Opens a row's submenu with focus on its first row. */
  onOpenSubmenu: (submenuId: string) => void;
  /** Closes a row's submenu, if it is the open one. */
  onCloseSubmenu: (submenuId: string) => void;
  /** Renders a submenu row's nested menu level (`ActionMenuItems`). */
  renderSubmenu: (item: ActionMenuSubmenuItem, level: ActionMenuSubmenuLevel) => ReactNode;
}

/**
 * The rows of one menu level, inside its popover content: separators, labels, links, submenu
 * rows, selectable rows, and each run of radio rows as a labelled group. The popover renders them
 * only while the level is open (and while it animates closed), so a closed menu builds no rows.
 * The level passes stable callbacks: an open level renders its rows again only when its items,
 * size or open submenu change, and a selectable row only when its own item changes.
 */
export const ActionMenuRows = memo(function ActionMenuRows({
  items,
  size,
  externalLabel,
  levelId,
  openSubmenuId,
  onHoverRow,
  onRun,
  onCloseMenu,
  onOpenSubmenu,
  onCloseSubmenu,
  renderSubmenu,
}: ActionMenuRowsProps) {
  const linkComponent = useLinkComponent();
  const checkColumn = hasCheckColumn(items);
  // Any row but a submenu row closes an open submenu when the pointer moves over it.
  const hoverPlainRow = useCallback(() => onHoverRow(null), [onHoverRow]);

  const labelEntryId = (id: string) => `${levelId}-label-${id}`;

  const renderEntry = (item: ActionMenuEntry): ReactNode => {
    switch (item.kind) {
      case "separator":
        return (
          <div
            key={item.id}
            role="separator"
            aria-orientation="horizontal"
            className={actionMenuSeparatorVariants()}
          />
        );
      case "label":
        return (
          <div
            key={item.id}
            id={labelEntryId(item.id)}
            className={actionMenuLabelVariants({ size })}
          >
            {item.label}
          </div>
        );
      case "link": {
        const className = menuOptionVariants({ size, itemAppearance: "list", selected: false });
        const content = (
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
            <span data-action-menu-label="" className={actionMenuRowLabelVariants()}>
              {item.label}
            </span>
          </span>
        );
        const onPointerMove = (event: Parameters<typeof focusOnPointerMove>[0]) => {
          focusOnPointerMove(event);
          hoverPlainRow();
        };
        return item.external ? (
          <a
            key={item.id}
            href={item.href}
            target="_blank"
            rel="noopener noreferrer"
            role="menuitem"
            tabIndex={-1}
            data-action-menu-item=""
            className={className}
            onPointerMove={onPointerMove}
            onClick={onCloseMenu}
          >
            {content}
            <span className="sr-only"> {externalLabel}</span>
          </a>
        ) : (
          <InjectedLink
            key={item.id}
            component={linkComponent}
            href={item.href}
            role="menuitem"
            tabIndex={-1}
            data-action-menu-item=""
            className={className}
            onPointerMove={onPointerMove}
            onClick={onCloseMenu}
          >
            {content}
          </InjectedLink>
        );
      }
      case "submenu":
        return (
          <ActionMenuSubmenu
            key={item.id}
            item={item}
            size={size}
            checkColumn={checkColumn}
            open={openSubmenuId === item.id}
            onOpen={() => onOpenSubmenu(item.id)}
            onClose={() => onCloseSubmenu(item.id)}
            onHover={() => onHoverRow(item.id)}
          >
            {(level) => renderSubmenu(item, level)}
          </ActionMenuSubmenu>
        );
      case "action":
      case "checkbox":
      case "radio":
      case "toggle":
        return (
          <ActionMenuItem
            key={item.id}
            item={item}
            size={size}
            checkColumn={checkColumn}
            onRun={onRun}
            onHover={hoverPlainRow}
          />
        );
    }
  };

  return actionMenuBlocks(items).map((block) =>
    block.kind === "entry" ? (
      renderEntry(block.entry)
    ) : (
      <div
        key={block.id}
        role="group"
        aria-labelledby={block.labelEntryId === null ? undefined : labelEntryId(block.labelEntryId)}
        className={actionMenuGroupVariants()}
      >
        {block.entries.map(renderEntry)}
      </div>
    ),
  );
});
