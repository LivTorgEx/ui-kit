"use client";

import { useContext, type ComponentPropsWithoutRef, type CSSProperties } from "react";
import { ArrowDown, ArrowUp, ChevronsUpDown } from "lucide-react";
import { cn } from "../../utils/cn";
import type { TableSortDirection } from "./sort";
import { TableDensityContext } from "./TableDensityContext";
import { TableStickyHeadersContext } from "./TableStickyHeadersContext";
import {
  tableHeaderCellVariants,
  tableSortButtonVariants,
  tableSortIconVariants,
  type TableAlign,
  type TableEdge,
} from "./tableVariants";

export interface TableHeaderCellProps extends Omit<ComponentPropsWithoutRef<"th">, "width"> {
  align?: TableAlign;
  edge?: TableEdge;
  /** Sets the column width when the table uses fixed layout. */
  width?: CSSProperties["width"];
  /** Current sort of this column; `null` or omitted means unsorted. Used only with `onSort`. */
  sortDirection?: TableSortDirection | null;
  /**
   * Makes the column sortable: the header content renders inside a button that calls `onSort`,
   * with a direction icon. While sorted, the cell carries `aria-sort`.
   */
  onSort?: () => void;
}

const ariaSortByDirection: Record<TableSortDirection, "ascending" | "descending"> = {
  asc: "ascending",
  desc: "descending",
};

export function TableHeaderCell({
  align = "left",
  edge = "none",
  width,
  style,
  className,
  sortDirection = null,
  onSort,
  children,
  "aria-sort": ariaSort,
  ...props
}: TableHeaderCellProps) {
  const density = useContext(TableDensityContext);
  const stickyHeaders = useContext(TableStickyHeadersContext);
  const sortable = onSort !== undefined;
  const active = sortable && sortDirection !== null;

  return (
    <th
      {...props}
      aria-sort={
        sortable
          ? sortDirection === null
            ? undefined
            : ariaSortByDirection[sortDirection]
          : ariaSort
      }
      style={width === undefined ? style : { ...style, width }}
      className={cn(tableHeaderCellVariants({ density, align, edge, stickyHeaders }), className)}
    >
      {sortable ? (
        <button
          type="button"
          onClick={onSort}
          className={tableSortButtonVariants({ align, active })}
        >
          <span className="min-w-0">{children}</span>
          {sortDirection === "asc" ? (
            <ArrowUp aria-hidden="true" className={tableSortIconVariants({ active })} />
          ) : sortDirection === "desc" ? (
            <ArrowDown aria-hidden="true" className={tableSortIconVariants({ active })} />
          ) : (
            <ChevronsUpDown aria-hidden="true" className={tableSortIconVariants({ active })} />
          )}
        </button>
      ) : (
        children
      )}
    </th>
  );
}
