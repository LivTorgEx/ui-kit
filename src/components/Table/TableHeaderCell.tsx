"use client";

import { useContext, type ComponentPropsWithoutRef, type CSSProperties } from "react";
import { cn } from "../../utils/cn";
import { TableDensityContext } from "./TableDensityContext";
import { TableStickyHeadersContext } from "./TableStickyHeadersContext";
import { tableHeaderCellVariants, type TableAlign, type TableEdge } from "./tableVariants";

export interface TableHeaderCellProps extends Omit<ComponentPropsWithoutRef<"th">, "width"> {
  align?: TableAlign;
  edge?: TableEdge;
  /** Sets the column width when the table uses fixed layout. */
  width?: CSSProperties["width"];
}

export function TableHeaderCell({
  align = "left",
  edge = "none",
  width,
  style,
  className,
  ...props
}: TableHeaderCellProps) {
  const density = useContext(TableDensityContext);
  const stickyHeaders = useContext(TableStickyHeadersContext);
  return (
    <th
      {...props}
      style={width === undefined ? style : { ...style, width }}
      className={cn(tableHeaderCellVariants({ density, align, edge, stickyHeaders }), className)}
    />
  );
}
