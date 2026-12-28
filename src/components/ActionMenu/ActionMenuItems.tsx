"use client";

import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type MouseEvent,
} from "react";
import { cn } from "../../utils/cn";
import { menuContentVariants } from "../DropdownMenu/menuVariants";
import { PopoverContent, type PopoverContentProps } from "../Popover/Popover";
import { ActionMenuRows } from "./ActionMenuRows";
import type { ActionMenuSubmenuLevel } from "./ActionMenuSubmenu";
import { focusMenuStart, handleMenuKeyDown, type MenuTypeahead } from "./actionMenuNavigation";
import type {
  ActionMenuAlign,
  ActionMenuEntry,
  ActionMenuInitialFocus,
  ActionMenuSide,
  ActionMenuSize,
  ActionMenuSubmenuItem,
} from "./actionMenuTypes";
import { actionMenuListVariants } from "./actionMenuVariants";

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
  const levelId = useId();
  const [submenu, setSubmenu] = useState<OpenSubmenu | null>(null);
  const typeaheadRef = useRef<MenuTypeahead>({ query: "", lastKeyAt: 0 });
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  // The latest open submenu and the latest `onCloseMenu` / `onReturnFocus`, for the rows'
  // callbacks: they stay the same functions, so an unchanged row does not render again when
  // this level renders with new callbacks from its parent.
  const submenuRef = useRef(submenu);
  const parentCallbacksRef = useRef({ onCloseMenu, onReturnFocus });
  useLayoutEffect(() => {
    submenuRef.current = submenu;
  }, [submenu]);
  useLayoutEffect(() => {
    parentCallbacksRef.current = { onCloseMenu, onReturnFocus };
  }, [onCloseMenu, onReturnFocus]);

  useEffect(
    () => () => {
      if (closeTimerRef.current !== null) clearTimeout(closeTimerRef.current);
    },
    [],
  );

  const cancelSubmenuClose = useCallback(() => {
    if (closeTimerRef.current === null) return;
    clearTimeout(closeTimerRef.current);
    closeTimerRef.current = null;
  }, []);

  const closeSubmenu = useCallback(() => {
    cancelSubmenuClose();
    setSubmenu(null);
  }, [cancelSubmenuClose]);

  /** The pointer moved over a row: a submenu row opens its submenu, another row closes it. */
  const hoverRow = useCallback(
    (submenuId: string | null) => {
      if (submenuId !== null) {
        cancelSubmenuClose();
        if (submenuRef.current?.id !== submenuId) setSubmenu({ id: submenuId, focus: "none" });
        return;
      }
      if (submenuRef.current === null || closeTimerRef.current !== null) return;
      closeTimerRef.current = setTimeout(() => {
        closeTimerRef.current = null;
        setSubmenu(null);
      }, SUBMENU_CLOSE_DELAY_MS);
    },
    [cancelSubmenuClose],
  );

  const openSubmenu = useCallback(
    (submenuId: string) => {
      cancelSubmenuClose();
      setSubmenu({ id: submenuId, focus: "first" });
    },
    [cancelSubmenuClose],
  );

  const closeSubmenuOf = useCallback(
    (submenuId: string) => {
      cancelSubmenuClose();
      setSubmenu((current) => (current?.id === submenuId ? null : current));
    },
    [cancelSubmenuClose],
  );

  const closeMenu = useCallback(() => parentCallbacksRef.current.onCloseMenu(), []);

  const returnFocus = useCallback(() => parentCallbacksRef.current.onReturnFocus(), []);

  /** A row of a submenu closes the whole menu: its submenu starts closing with the rest. */
  const closeMenuFromSubmenu = useCallback(() => {
    closeSubmenu();
    parentCallbacksRef.current.onCloseMenu();
  }, [closeSubmenu]);

  const run = useCallback((keepOpen: boolean, handler: () => void) => {
    if (!keepOpen) {
      parentCallbacksRef.current.onReturnFocus();
      parentCallbacksRef.current.onCloseMenu();
    }
    handler();
  }, []);

  const renderSubmenu = useCallback(
    (item: ActionMenuSubmenuItem, level: ActionMenuSubmenuLevel) => (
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
        onReturnFocus={returnFocus}
        onCloseLevel={level.onCloseLevel}
        onEscapeKeyDown={level.onEscapeKeyDown}
        id={level.id}
        contentRef={level.contentRef}
        onCloseAutoFocus={level.onCloseAutoFocus}
        onPointerDownOutside={level.onPointerDownOutside}
        onFocusOutside={level.onFocusOutside}
        onPointerEnter={cancelSubmenuClose}
      />
    ),
    [size, externalLabel, submenu, closeMenuFromSubmenu, returnFocus, cancelSubmenuClose],
  );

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
      <ActionMenuRows
        items={items}
        size={size}
        externalLabel={externalLabel}
        levelId={levelId}
        openSubmenuId={submenu === null ? null : submenu.id}
        onHoverRow={hoverRow}
        onRun={run}
        onCloseMenu={closeMenu}
        onOpenSubmenu={openSubmenu}
        onCloseSubmenu={closeSubmenuOf}
        renderSubmenu={renderSubmenu}
      />
    </PopoverContent>
  );
}
