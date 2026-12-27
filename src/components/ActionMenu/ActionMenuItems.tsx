"use client";

import { useEffect, useId, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { Check } from "lucide-react";
import { useLinkComponent } from "../../hooks/useLinkComponent";
import { cn } from "../../utils/cn";
import { menuContentVariants, menuOptionVariants } from "../DropdownMenu/menuVariants";
import { InjectedLink } from "../Link/InjectedLink";
import { PopoverContent, type PopoverContentProps } from "../Popover/Popover";
import { ActionMenuItem } from "./ActionMenuItem";
import { ActionMenuSubmenu } from "./ActionMenuSubmenu";
import { actionMenuBlocks, hasCheckColumn } from "./actionMenuBlocks";
import {
  focusMenuStart,
  focusOnPointerMove,
  handleMenuKeyDown,
  type MenuTypeahead,
} from "./actionMenuNavigation";
import type {
  ActionMenuAlign,
  ActionMenuEntry,
  ActionMenuInitialFocus,
  ActionMenuSide,
  ActionMenuSize,
} from "./actionMenuTypes";
import {
  actionMenuCheckVariants,
  actionMenuGroupVariants,
  actionMenuLabelVariants,
  actionMenuListVariants,
  actionMenuRowContentVariants,
  actionMenuRowLabelVariants,
  actionMenuSeparatorVariants,
} from "./actionMenuVariants";

/**
 * How long an open submenu stays open after the pointer moves onto another row, so a pointer
 * crossing a row on its way into the submenu does not close it.
 */
const SUBMENU_CLOSE_DELAY_MS = 150;

interface OpenSubmenu {
  id: string;
  /** "first" when opened by click or keyboard; "none" keeps focus on the row (hover). */
  focus: "first" | "none";
}

export interface ActionMenuItemsProps {
  items: readonly ActionMenuEntry[];
  /** Accessible name of this menu level; a submenu is named by its row (`labelledBy`). */
  label?: string;
  labelledBy?: string;
  size: ActionMenuSize;
  /** Screen-reader suffix for external link items. */
  externalLabel?: string;
  side: ActionMenuSide;
  align: ActionMenuAlign;
  sideOffset?: number;
  alignOffset?: number;
  /** Where focus goes when this level opens. */
  initialFocus: ActionMenuInitialFocus;
  /** Closes the whole menu, every level. */
  onCloseMenu: () => void;
  /**
   * Moves focus to where it returns when the menu closes (the trigger). Runs before a row
   * closes the menu and runs its handler, so a dialog the handler opens returns focus there,
   * and before Tab closes the menu, so focus never stays on a closing submenu.
   */
  onReturnFocus: () => void;
  /** On a submenu level: ArrowLeft on a row closes this level. */
  onCloseLevel?: () => void;
  /** The id of this level's menu element (a submenu row's `aria-controls`). */
  id?: string;
  /** Callback ref of this level's menu element (a submenu measures it to choose where it opens). */
  contentRef?: (content: HTMLDivElement | null) => void;
  /** Called when this level opens, before focus moves into it. */
  onOpen?: () => void;
  onEscapeKeyDown?: PopoverContentProps["onEscapeKeyDown"];
  onCloseAutoFocus?: PopoverContentProps["onCloseAutoFocus"];
  onPointerDownOutside?: PopoverContentProps["onPointerDownOutside"];
  onFocusOutside?: PopoverContentProps["onFocusOutside"];
  onPointerEnter?: () => void;
  onContextMenu?: (event: MouseEvent<HTMLDivElement>) => void;
}

/**
 * One menu level, shared by `ActionMenu`, `ContextMenu` and submenus: the popover content with
 * its rows and keyboard. ArrowUp/ArrowDown move (wrapping), Home/End jump, a letter moves to
 * the next row starting with it, Enter or Space runs the focused row, ArrowRight/ArrowLeft move
 * between a row and its favourite star, Tab closes the menu, and on a submenu ArrowLeft closes
 * the level. Disabled rows are skipped. Clicks and keys inside the menu do not reach parents
 * such as clickable table rows.
 */
export function ActionMenuItems({
  items,
  label,
  labelledBy,
  size,
  externalLabel = "(opens in new tab)",
  side,
  align,
  sideOffset,
  alignOffset,
  initialFocus,
  onCloseMenu,
  onReturnFocus,
  onCloseLevel,
  id,
  contentRef,
  onOpen,
  onEscapeKeyDown,
  onCloseAutoFocus,
  onPointerDownOutside,
  onFocusOutside,
  onPointerEnter,
  onContextMenu,
}: ActionMenuItemsProps) {
  const linkComponent = useLinkComponent();
  const levelId = useId();
  const [submenu, setSubmenu] = useState<OpenSubmenu | null>(null);
  const typeaheadRef = useRef<MenuTypeahead>({ query: "", lastKeyAt: 0 });
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const checkColumn = hasCheckColumn(items);

  useEffect(
    () => () => {
      if (closeTimerRef.current !== null) clearTimeout(closeTimerRef.current);
    },
    [],
  );

  const cancelSubmenuClose = () => {
    if (closeTimerRef.current === null) return;
    clearTimeout(closeTimerRef.current);
    closeTimerRef.current = null;
  };

  const closeSubmenu = () => {
    cancelSubmenuClose();
    setSubmenu(null);
  };

  /** The pointer moved over a row: a submenu row opens its submenu, another row closes it. */
  const hoverRow = (submenuId: string | null) => {
    if (submenuId !== null) {
      cancelSubmenuClose();
      if (submenu?.id !== submenuId) setSubmenu({ id: submenuId, focus: "none" });
      return;
    }
    if (submenu === null || closeTimerRef.current !== null) return;
    closeTimerRef.current = setTimeout(() => {
      closeTimerRef.current = null;
      setSubmenu(null);
    }, SUBMENU_CLOSE_DELAY_MS);
  };

  /** A row of a submenu closes the whole menu: its submenu starts closing with the rest. */
  const closeMenuFromSubmenu = () => {
    closeSubmenu();
    onCloseMenu();
  };

  const run = (keepOpen: boolean, handler: () => void) => {
    if (!keepOpen) {
      onReturnFocus();
      onCloseMenu();
    }
    handler();
  };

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
          hoverRow(null);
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
            open={submenu?.id === item.id}
            onOpen={() => {
              cancelSubmenuClose();
              setSubmenu({ id: item.id, focus: "first" });
            }}
            onClose={() => {
              cancelSubmenuClose();
              setSubmenu((current) => (current?.id === item.id ? null : current));
            }}
            onHover={() => hoverRow(item.id)}
          >
            {(level) => (
              <ActionMenuItems
                items={item.items}
                labelledBy={level.labelledBy}
                size={size}
                externalLabel={externalLabel}
                side={level.position.side}
                align={level.position.align}
                sideOffset={level.position.sideOffset}
                alignOffset={level.position.alignOffset}
                initialFocus={submenu?.id === item.id ? submenu.focus : "none"}
                onCloseMenu={closeMenuFromSubmenu}
                onReturnFocus={onReturnFocus}
                onCloseLevel={level.onCloseLevel}
                onEscapeKeyDown={level.onEscapeKeyDown}
                id={level.id}
                contentRef={level.contentRef}
                onCloseAutoFocus={level.onCloseAutoFocus}
                onPointerDownOutside={level.onPointerDownOutside}
                onFocusOutside={level.onFocusOutside}
                onPointerEnter={cancelSubmenuClose}
              />
            )}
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
            onRun={run}
            onHover={() => hoverRow(null)}
          />
        );
    }
  };

  return (
    <PopoverContent
      ref={contentRef}
      id={id}
      role="menu"
      aria-label={label}
      aria-labelledby={labelledBy}
      aria-orientation="vertical"
      side={side}
      align={align}
      sideOffset={sideOffset}
      alignOffset={alignOffset}
      className={cn(menuContentVariants({ size }), actionMenuListVariants({ size }))}
      onOpenAutoFocus={(event) => {
        event.preventDefault();
        onOpen?.();
        if (event.currentTarget instanceof HTMLElement) {
          focusMenuStart(event.currentTarget, initialFocus);
        }
      }}
      onEscapeKeyDown={onEscapeKeyDown}
      onCloseAutoFocus={(event) => {
        // This component stays mounted while the level is closed; only its content unmounts.
        // However the level closed (Tab, a click outside, the caller, or the level above moving
        // on), a submenu open at that time must not show again when the level next opens.
        closeSubmenu();
        onCloseAutoFocus?.(event);
      }}
      onPointerDownOutside={onPointerDownOutside}
      onFocusOutside={onFocusOutside}
      onPointerEnter={onPointerEnter}
      onContextMenu={onContextMenu}
      onKeyDown={(event) => {
        // Keys handled by the menu never reach parents such as keyboard-activated table rows,
        // and a submenu's keys never reach the level that opened it.
        event.stopPropagation();
        switch (handleMenuKeyDown(event, typeaheadRef.current)) {
          case "moved":
            if (submenu !== null) closeSubmenu();
            return;
          case "close":
            // A hover-opened submenu closes with the menu, not after its exit animation.
            closeSubmenu();
            onReturnFocus();
            onCloseMenu();
            return;
          case "back":
            if (onCloseLevel) {
              event.preventDefault();
              onCloseLevel();
            }
            return;
          case "none":
            return;
        }
      }}
      onClick={(event) => event.stopPropagation()}
    >
      {actionMenuBlocks(items).map((block) =>
        block.kind === "entry" ? (
          renderEntry(block.entry)
        ) : (
          <div
            key={block.id}
            role="group"
            aria-labelledby={
              block.labelEntryId === null ? undefined : labelEntryId(block.labelEntryId)
            }
            className={actionMenuGroupVariants()}
          >
            {block.entries.map(renderEntry)}
          </div>
        ),
      )}
    </PopoverContent>
  );
}
