"use client";

import { useContext, type ComponentPropsWithoutRef } from "react";
import { cn } from "../../utils/cn";
import { TableDensityContext } from "./TableDensityContext";
import { TableStickyHeadersContext } from "./TableStickyHeadersContext";
import {
  tableContainerVariants,
  tableVariants,
  type TableDensity,
  type TableLayout,
} from "./tableVariants";

export interface TableProps extends ComponentPropsWithoutRef<"table"> {
  containerClassName?: string;
  /** `dense` keeps the default look with tighter rows (single-line rows are 32px), for terminal panels. */
  density?: TableDensity;
  layout?: TableLayout;
  /**
   * Marks the table as refetching: sets `aria-busy` and dims the body while the previous rows
   * stay visible.
   */
  busy?: boolean;
}

export function Table({
  className,
  containerClassName,
  density = "default",
  layout = "auto",
  busy = false,
  "aria-busy": ariaBusy,
  ...props
}: TableProps) {
  const stickyHeaders = useContext(TableStickyHeadersContext);

  return (
    <TableDensityContext.Provider value={density}>
      <div className={cn(tableContainerVariants({ density, stickyHeaders }), containerClassName)}>
        <table
          {...props}
          aria-busy={busy ? true : ariaBusy}
          className={cn(tableVariants({ density, layout, busy }), className)}
        />
      </div>
    </TableDensityContext.Provider>
  );
}
