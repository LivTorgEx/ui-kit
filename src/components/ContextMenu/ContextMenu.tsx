"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import { ActionMenuItems } from "../ActionMenu/ActionMenuItems";
import type { ActionMenuEntry, ActionMenuSize } from "../ActionMenu/actionMenuTypes";
import { Popover, PopoverAnchor } from "../Popover/Popover";

/** A point in viewport (client) coordinates, as `MouseEvent.clientX` / `clientY`. */
export interface ContextMenuPoint {
  x: number;
  y: number;
}

export interface ContextMenuProps {
  /** Shown while `open` and `point` is set. */
  open: boolean;
  /** Called with `false` when the menu closes: Esc, Tab, a click outside or a row that ran. */
  onOpenChange: (open: boolean) => void;
  /** Where the menu opens, for example the pointer of a `contextmenu` event. */
  point: ContextMenuPoint | null;
  /** The same rows as `ActionMenu`: actions, checkboxes, radio groups, toggles, submenus. */
  items: readonly ActionMenuEntry[];
  /** Accessible name of the menu. */
  label: string;
  size?: ActionMenuSize;
}

/**
 * A menu that opens at a point instead of a trigger, for right-click menus. The caller listens
 * for `contextmenu`, calls `preventDefault`, and passes the pointer as `point`; the menu opens
 * below and to the right of it, flipping at the viewport edges. It has the rows and keyboard of
 * `ActionMenu`: focus starts on the menu, so ArrowDown goes to the first row and ArrowUp to the
 * last. When it closes, focus returns to the element that had it before. A right-click inside
 * the menu does not open the browser's own menu.
 * Square corners by design (first release): the menu takes the square `ActionMenu` surface.
 */
export function ContextMenu({
  open,
  onOpenChange,
  point,
  items,
  label,
  size = "default",
}: ContextMenuProps) {
  const returnFocusRef = useRef<HTMLElement | null>(null);
  // The last point the menu opened at. Without a point the anchor stays there, so the menu
  // fades out in place instead of jumping to the top-left corner.
  const lastPointRef = useRef<ContextMenuPoint>({ x: 0, y: 0 });
  useLayoutEffect(() => {
    if (point !== null) lastPointRef.current = point;
  }, [point]);
  const x = point?.x;
  const y = point?.y;
  // A zero-size anchor at the point. A new object only when the point moves, so the popover
  // positions again only then. The popover takes a new anchor one frame late, so on opening it
  // first measures the previous one; that one reads the last point, which the layout effect
  // above has already set, so the menu never shows at an old place.
  const virtualRef = useMemo(
    () => ({
      current: {
        getBoundingClientRect: () => {
          const at = x === undefined || y === undefined ? lastPointRef.current : { x, y };
          return DOMRect.fromRect({ x: at.x, y: at.y, width: 0, height: 0 });
        },
      },
    }),
    [x, y],
  );

  const returnFocus = () => {
    const target = returnFocusRef.current;
    if (target !== null && target.isConnected) target.focus({ preventScroll: true });
  };

  return (
    <Popover open={open && point !== null} onOpenChange={onOpenChange}>
      <PopoverAnchor virtualRef={virtualRef} />
      <ActionMenuItems
        items={items}
        label={label}
        size={size}
        side="bottom"
        align="start"
        sideOffset={0}
        initialFocus="menu"
        onOpen={() => {
          const active = document.activeElement;
          returnFocusRef.current =
            active instanceof HTMLElement && active !== document.body ? active : null;
        }}
        onCloseMenu={() => onOpenChange(false)}
        // Focus returns before a row's handler runs, so a dialog the row opens returns focus
        // to the same element.
        onReturnFocus={returnFocus}
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          const active = document.activeElement;
          if (active === null || active === document.body) returnFocus();
        }}
        onContextMenu={(event) => event.preventDefault()}
      />
    </Popover>
  );
}
