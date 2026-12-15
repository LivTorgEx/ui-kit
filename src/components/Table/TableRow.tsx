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
import { tableRowVariants } from "./tableVariants";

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
}

export function TableRow({
  className,
  interactive = false,
  selected,
  href,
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
        className={cn(
          tableRowVariants({
            density,
            interactive: interactive || linked,
            selected: selected ?? false,
            linked,
          }),
          className,
        )}
      />
    </TableRowLinkContext.Provider>
  );
}
