"use client";

import { useContext, type ComponentPropsWithoutRef, type CSSProperties } from "react";
import { cn } from "../../utils/cn";
import { TableDensityContext } from "./TableDensityContext";
import { tableCellVariants, type TableAlign, type TableEdge } from "./tableVariants";

export interface TableCellProps extends Omit<ComponentPropsWithoutRef<"td">, "width"> {
  align?: TableAlign;
  edge?: TableEdge;
  numeric?: boolean;
  /** Sets the column width when the table uses fixed layout. */
  width?: CSSProperties["width"];
}

export function TableCell({
  align = "left",
  edge = "none",
  numeric = false,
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
      className={cn(tableCellVariants({ density, align, edge, numeric }), className)}
    />
  );
}
