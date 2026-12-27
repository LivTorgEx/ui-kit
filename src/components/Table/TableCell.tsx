"use client";

import { useContext, type ComponentPropsWithoutRef, type CSSProperties } from "react";
import { cn } from "../../utils/cn";
import { TableDensityContext } from "./TableDensityContext";
import { tableCellVariants, type TableAlign, type TableEdge } from "./tableVariants";

export interface TableCellProps extends Omit<ComponentPropsWithoutRef<"td">, "width"> {
  align?: TableAlign;
  edge?: TableEdge;
  numeric?: boolean;
  /**
   * Keeps the content on one line. The column takes the full text width, and a table wider than
   * its container scrolls sideways instead of wrapping the text.
   */
  nowrap?: boolean;
  /** Sets the column width when the table uses fixed layout. */
  width?: CSSProperties["width"];
}

export function TableCell({
  align = "left",
  edge = "none",
  numeric = false,
  nowrap = false,
  width,
  style,
  className,
  ...props
}: TableCellProps) {
  const density = useContext(TableDensityContext);
  return (
    <td
      {...props}
      style={width === undefined ? style : { ...style, width }}
      className={cn(tableCellVariants({ density, align, edge, numeric, nowrap }), className)}
    />
  );
}
