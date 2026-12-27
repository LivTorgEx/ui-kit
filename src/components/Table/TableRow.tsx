"use client";

import {
  useCallback,
  useContext,
  useMemo,
  useRef,
  type ComponentPropsWithoutRef,
  type MouseEvent as ReactMouseEvent,
} from "react";
import { cn } from "../../utils/cn";
import { followRowLink, isRowLinkClick } from "./rowLink";
import { TableDensityContext } from "./TableDensityContext";
import { TableRowLinkContext, type TableRowLinkValue } from "./TableRowLinkContext";
import { tableRowVariants, type TableRowFillTone } from "./tableVariants";

/** Depth fill of a `TableRow`. */
export interface TableRowFill {
  /** Share of the row width, from 0 to 1; values outside the range are clamped. */
  value: number;
  /** `positive` (emerald) or `loss` (red). */
  tone: TableRowFillTone;
}

export interface TableRowProps extends ComponentPropsWithoutRef<"tr"> {
  interactive?: boolean;
  /**
   * Selection state of the row: sets `aria-selected` and the selected tone. Leave it undefined in
   * tables without row selection.
   */
  selected?: boolean;
  /**
   * Row link. Put a `TableRowLink` in the first cell: it is the focusable link (Tab, Enter, open
   * in new tab). A click elsewhere on the row opens it too, except on interactive elements
   * (buttons, links, inputs, menus) and when the click ends a text selection.
   */
  href?: string;
  /**
   * Depth fill: a translucent band from the right edge behind the cells, `value` of the row
   * width, for example an order book level's share of the deepest level. It is decorative; the
   * cells carry the values.
   */
  fill?: TableRowFill;
}

function fillShare(value: number): number {
  return Number.isFinite(value) ? Math.min(1, Math.max(0, value)) : 0;
}

export function TableRow({
  className,
  interactive = false,
  selected,
  href,
  fill,
  style,
  onClick,
  "aria-selected": ariaSelected,
  ...props
}: TableRowProps) {
  const density = useContext(TableDensityContext);
  const linkElementRef = useRef<HTMLAnchorElement | null>(null);
  const registerLink = useCallback((element: HTMLAnchorElement | null) => {
    linkElementRef.current = element;
  }, []);
  const rowLink = useMemo<TableRowLinkValue | null>(
    () => (href === undefined ? null : { href, registerLink }),
    [href, registerLink],
  );
  const linked = href !== undefined;
  const share = fill === undefined ? 0 : fillShare(fill.value);
  const fillTone = fill !== undefined && share > 0 ? fill.tone : "none";

  const handleClick = (event: ReactMouseEvent<HTMLTableRowElement>) => {
    onClick?.(event);
    const link = linkElementRef.current;
    if (link !== null && isRowLinkClick(event)) followRowLink(link, event);
  };

  return (
    <TableRowLinkContext.Provider value={rowLink}>
      <tr
        {...props}
        onClick={linked ? handleClick : onClick}
        aria-selected={selected ?? ariaSelected}
        style={fillTone === "none" ? style : { ...style, backgroundSize: `${share * 100}% 100%` }}
        className={cn(
          tableRowVariants({
            density,
            interactive: interactive || linked,
            selected: selected ?? false,
            linked,
            fill: fillTone,
          }),
          className,
        )}
      />
    </TableRowLinkContext.Provider>
  );
}
