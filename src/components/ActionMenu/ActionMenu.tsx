"use client";

import {
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  type ReactElement,
  type ReactNode,
} from "react";
import { Ellipsis } from "lucide-react";
import { useLinkComponent } from "../../hooks/useLinkComponent";
import { cn } from "../../utils/cn";
import { Button } from "../Button/Button";
import { menuContentVariants, menuOptionVariants } from "../DropdownMenu/menuVariants";
import { InjectedLink } from "../Link/InjectedLink";
import { Popover, PopoverContent, PopoverTrigger } from "../Popover/Popover";
import { actionMenuItemVariants, actionMenuLabelVariants } from "./actionMenuVariants";

export type ActionMenuTone = "default" | "danger";
export type ActionMenuSize = "default" | "compact";
export type ActionMenuAlign = "start" | "center" | "end";

/**
 * Moves focus to the menu trigger, closes the menu and runs `onSelect`, so a dialog that
 * `onSelect` opens returns focus to the trigger. Confirm destructive actions inside `onSelect`.
 */
export interface ActionMenuActionItem {
  kind: "action";
  id: string;
  label: ReactNode;
  icon?: ReactNode;
  tone?: ActionMenuTone;
  disabled?: boolean;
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
  | ActionMenuSeparatorItem
  | ActionMenuLabelItem;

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
  size?: ActionMenuSize;
  /** Screen-reader suffix for external link items. */
  externalLabel?: string;
}

type InitialFocus = "first" | "last";

const ENABLED_ITEM_SELECTOR = '[role="menuitem"]:not([aria-disabled="true"])';
const TYPEAHEAD_RESET_MS = 500;

function enabledItems(menu: HTMLElement): HTMLElement[] {
  return Array.from(menu.querySelectorAll<HTMLElement>(ENABLED_ITEM_SELECTOR));
}

function focusOnPointerMove(event: PointerEvent<HTMLElement>) {
  if (event.pointerType === "mouse" && document.activeElement !== event.currentTarget) {
    event.currentTarget.focus();
  }
}

/**
 * Button-triggered menu of row or page actions (not a value selector; see `DropdownMenu`).
 * Keyboard: Enter, Space or ArrowDown opens and focuses the first item, ArrowUp the last.
 * Inside the menu, ArrowUp/ArrowDown move (wrapping), Home/End jump, typing a letter moves to
 * the next matching item, Enter or Space activates, and Esc or Tab closes and returns focus to
 * the trigger. Disabled items are skipped. Clicks inside the menu do not bubble to parents
 * such as clickable table rows.
 */
export function ActionMenu({
  items,
  label,
  renderTrigger,
  align = "end",
  size = "default",
  externalLabel = "(opens in new tab)",
}: ActionMenuProps) {
  const linkComponent = useLinkComponent();
  const [open, setOpen] = useState(false);
  const initialFocusRef = useRef<InitialFocus>("first");
  const typeaheadRef = useRef({ query: "", lastKeyAt: 0 });
  const triggerRef = useRef<HTMLButtonElement>(null);

  const changeOpen = (next: boolean) => {
    if (!next) initialFocusRef.current = "first";
    setOpen(next);
  };

  const focusEdgeItem = (menu: HTMLElement, edge: InitialFocus) => {
    const list = enabledItems(menu);
    const target = edge === "first" ? list[0] : list[list.length - 1];
    if (target) target.focus();
    else menu.focus();
  };

  const focusByTypeahead = (
    key: string,
    timeStamp: number,
    list: HTMLElement[],
    current: number,
  ) => {
    const state = typeaheadRef.current;
    if (timeStamp - state.lastKeyAt > TYPEAHEAD_RESET_MS) state.query = "";
    state.lastKeyAt = timeStamp;
    state.query += key.toLowerCase();
    // A single letter moves past the current item; a longer query may stay on it.
    const start = state.query.length === 1 ? current + 1 : Math.max(current, 0);
    for (let offset = 0; offset < list.length; offset += 1) {
      const item = list[(start + offset) % list.length];
      if ((item.textContent ?? "").trim().toLowerCase().startsWith(state.query)) {
        item.focus();
        return;
      }
    }
  };

  const onTriggerKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    event.preventDefault();
    initialFocusRef.current = event.key === "ArrowUp" ? "last" : "first";
    setOpen(true);
  };

  const onMenuKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    // Keys handled by the menu never reach parents such as keyboard-activated table rows.
    event.stopPropagation();
    const list = enabledItems(event.currentTarget);
    const current = list.findIndex((item) => item === document.activeElement);

    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        list[current < 0 ? 0 : (current + 1) % list.length]?.focus();
        return;
      case "ArrowUp":
        event.preventDefault();
        list[current <= 0 ? list.length - 1 : current - 1]?.focus();
        return;
      case "Home":
        event.preventDefault();
        list[0]?.focus();
        return;
      case "End":
        event.preventDefault();
        list[list.length - 1]?.focus();
        return;
      case "Tab":
        event.preventDefault();
        changeOpen(false);
        return;
      case " ":
        // Buttons activate on Space natively; links do not.
        if (event.target instanceof HTMLAnchorElement) {
          event.preventDefault();
          event.target.click();
        }
        return;
    }

    if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
      focusByTypeahead(event.key, event.timeStamp, list, current);
    }
  };

  const trigger = renderTrigger ? (
    renderTrigger({ open })
  ) : (
    <Button
      type="button"
      variant="icon-ghost"
      size="xs"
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
      <PopoverContent
        role="menu"
        aria-label={label}
        aria-orientation="vertical"
        align={align}
        className={cn(menuContentVariants({ size }), "py-1")}
        onOpenAutoFocus={(event) => {
          event.preventDefault();
          if (event.currentTarget instanceof HTMLElement) {
            focusEdgeItem(event.currentTarget, initialFocusRef.current);
          }
        }}
        onCloseAutoFocus={(event) => {
          // An action item already focused the trigger, and what it opened (for example a
          // dialog) may have taken focus since; keep focus where it is. Otherwise the popover
          // returns focus to the trigger.
          const active = document.activeElement;
          if (active instanceof HTMLElement && active !== document.body) event.preventDefault();
        }}
        onKeyDown={onMenuKeyDown}
        onClick={(event) => event.stopPropagation()}
      >
        {items.map((item) => {
          switch (item.kind) {
            case "separator":
              return (
                <div
                  key={item.id}
                  role="separator"
                  aria-orientation="horizontal"
                  className="my-1 h-px bg-gray-800"
                />
              );
            case "label":
              return (
                <div key={item.id} className={actionMenuLabelVariants({ size })}>
                  {item.label}
                </div>
              );
            case "link": {
              const className = menuOptionVariants({
                size,
                itemAppearance: "list",
                selected: false,
              });
              const content = (
                <span className="flex min-w-0 items-center gap-2">
                  {item.icon ? (
                    <span aria-hidden="true" className="flex shrink-0">
                      {item.icon}
                    </span>
                  ) : null}
                  <span className="min-w-0 truncate">{item.label}</span>
                </span>
              );
              return item.external ? (
                <a
                  key={item.id}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  role="menuitem"
                  tabIndex={-1}
                  className={className}
                  onPointerMove={focusOnPointerMove}
                  onClick={() => changeOpen(false)}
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
                  className={className}
                  onPointerMove={focusOnPointerMove}
                  onClick={() => changeOpen(false)}
                >
                  {content}
                </InjectedLink>
              );
            }
            case "action":
              return (
                <button
                  key={item.id}
                  type="button"
                  role="menuitem"
                  tabIndex={-1}
                  disabled={item.disabled}
                  aria-disabled={item.disabled ? true : undefined}
                  className={cn(
                    menuOptionVariants({ size, itemAppearance: "list", selected: false }),
                    actionMenuItemVariants({ tone: item.tone ?? "default" }),
                  )}
                  onPointerMove={focusOnPointerMove}
                  onClick={() => {
                    if (item.disabled) return;
                    // Focus moves to the trigger before the menu closes, so a dialog that
                    // `onSelect` opens returns focus there instead of to the removed item.
                    triggerRef.current?.focus();
                    changeOpen(false);
                    item.onSelect();
                  }}
                >
                  <span className="flex min-w-0 items-center gap-2">
                    {item.icon ? (
                      <span aria-hidden="true" className="flex shrink-0">
                        {item.icon}
                      </span>
                    ) : null}
                    <span className="min-w-0 truncate">{item.label}</span>
                  </span>
                </button>
              );
          }
        })}
      </PopoverContent>
    </Popover>
  );
}
