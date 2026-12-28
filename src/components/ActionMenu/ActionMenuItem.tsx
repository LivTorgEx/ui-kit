"use client";

import { memo, useId } from "react";
import { Check, Star } from "lucide-react";
import { cn } from "../../utils/cn";
import { menuOptionVariants } from "../DropdownMenu/menuVariants";
import { ActionMenuShortcut } from "./ActionMenuShortcut";
import { focusOnPointerMove } from "./actionMenuNavigation";
import { ariaKeyShortcuts, shortcutKeys } from "./actionMenuShortcutKeys";
import type { ActionMenuSelectableItem, ActionMenuSize } from "./actionMenuTypes";
import {
  actionMenuCheckVariants,
  actionMenuDescriptionVariants,
  actionMenuItemVariants,
  actionMenuRowButtonVariants,
  actionMenuRowContentVariants,
  actionMenuRowLabelVariants,
  actionMenuRowTextVariants,
  actionMenuRowVariants,
  actionMenuStarVariants,
  actionMenuSwitchThumbVariants,
  actionMenuSwitchTrackVariants,
  actionMenuTrailingVariants,
} from "./actionMenuVariants";

export interface ActionMenuItemProps {
  item: ActionMenuSelectableItem;
  size: ActionMenuSize;
  /** The menu level has checkbox or radio rows, so every row keeps the check column. */
  checkColumn: boolean;
  /** Runs the row's handler; the menu closes first unless `keepOpen` is true. */
  onRun: (keepOpen: boolean, handler: () => void) => void;
  /** The pointer moved over the row (another row's open submenu closes). */
  onHover: () => void;
}

function rowRole(
  item: ActionMenuSelectableItem,
): "menuitem" | "menuitemcheckbox" | "menuitemradio" {
  switch (item.kind) {
    case "action":
      return "menuitem";
    case "checkbox":
    case "toggle":
      return "menuitemcheckbox";
    case "radio":
      return "menuitemradio";
  }
}

function rowChecked(item: ActionMenuSelectableItem): boolean | undefined {
  return item.kind === "action" ? undefined : item.checked;
}

/** What choosing the row does. Choosing the checked radio row changes nothing. */
function rowHandler(item: ActionMenuSelectableItem): () => void {
  switch (item.kind) {
    case "action":
      return item.onSelect;
    case "checkbox":
    case "toggle":
      return () => item.onCheckedChange(!item.checked);
    case "radio":
      return item.checked ? () => {} : item.onSelect;
  }
}

/**
 * One selectable row: `menuitem` (action), `menuitemcheckbox` (checkbox with a check, toggle with
 * a switch) or `menuitemradio` (radio with a check), with an optional icon, description line,
 * shortcut keys and trailing favourite star. Memoized: the menu level passes stable `onRun` and
 * `onHover`, so the row renders again only when its `item`, `size` or `checkColumn` changes.
 */
export const ActionMenuItem = memo(function ActionMenuItem({
  item,
  size,
  checkColumn,
  onRun,
  onHover,
}: ActionMenuItemProps) {
  const labelId = useId();
  const descriptionId = useId();
  const keys = item.shortcut ? shortcutKeys(item.shortcut) : [];
  const checked = rowChecked(item);
  const favorite = item.favorite;
  const showCheck = item.kind === "checkbox" || item.kind === "radio" ? item.checked : false;

  const row = (
    <button
      type="button"
      role={rowRole(item)}
      aria-checked={checked}
      aria-labelledby={labelId}
      aria-describedby={item.description ? descriptionId : undefined}
      aria-keyshortcuts={keys.length > 0 ? ariaKeyShortcuts(keys) : undefined}
      tabIndex={-1}
      disabled={item.disabled}
      aria-disabled={item.disabled ? true : undefined}
      data-action-menu-item=""
      className={cn(
        menuOptionVariants({ size, itemAppearance: "list", selected: false }),
        actionMenuItemVariants({
          tone: item.kind === "action" ? (item.tone ?? "default") : "default",
        }),
        favorite ? actionMenuRowButtonVariants() : undefined,
      )}
      onPointerMove={(event) => {
        focusOnPointerMove(event);
        onHover();
      }}
      onClick={() => {
        if (item.disabled) return;
        onRun(item.keepOpen ?? false, rowHandler(item));
      }}
    >
      <span className={actionMenuRowContentVariants()}>
        {checkColumn ? (
          <Check
            aria-hidden="true"
            size={14}
            className={actionMenuCheckVariants({ checked: showCheck })}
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
          {item.description ? (
            <span id={descriptionId} className={actionMenuDescriptionVariants({ size })}>
              {item.description}
            </span>
          ) : null}
        </span>
      </span>
      {keys.length > 0 || item.kind === "toggle" ? (
        <span className={actionMenuTrailingVariants()}>
          {keys.length > 0 ? <ActionMenuShortcut keys={keys} /> : null}
          {item.kind === "toggle" ? (
            <span
              aria-hidden="true"
              className={actionMenuSwitchTrackVariants({ checked: item.checked })}
            >
              <span className={actionMenuSwitchThumbVariants({ checked: item.checked })} />
            </span>
          ) : null}
        </span>
      ) : null}
    </button>
  );

  if (!favorite) return row;

  return (
    <div role="none" data-action-menu-row="" className={actionMenuRowVariants()}>
      {row}
      <button
        type="button"
        role="menuitemcheckbox"
        aria-checked={favorite.active}
        aria-label={favorite.label ?? "Favorite"}
        tabIndex={-1}
        data-action-menu-star=""
        className={actionMenuStarVariants({ active: favorite.active })}
        onPointerMove={(event) => {
          focusOnPointerMove(event);
          onHover();
        }}
        onClick={() => favorite.onToggle(!favorite.active)}
      >
        <Star aria-hidden="true" size={14} fill={favorite.active ? "currentColor" : "none"} />
      </button>
    </div>
  );
});
