"use client";

import { useContext, useState, type ComponentPropsWithoutRef } from "react";
import { cn } from "../../utils/cn";
import { TableDensityContext } from "./TableDensityContext";
import { TableScrollContainerContext } from "./TableScrollContainerContext";
import { TableStickyHeadersContext } from "./TableStickyHeadersContext";
import {
  tableContainerVariants,
  tableVariants,
  type TableDensity,
  type TableLayout,
} from "./tableVariants";

export interface TableProps extends ComponentPropsWithoutRef<"table"> {
  containerClassName?: string;
  /**
   * `dense` keeps the default look with tighter rows (single-line rows are 32px), for terminal
   * panels. `tight` has 20px rows with `xs` tabular numbers, a compact normal-case header, no row
   * dividers and no minimum width, for order book ladders and trade lists in narrow panels; its
   * `interactive` rows take a hover shade that shows on panel surfaces, and its `TableRow fill`
   * bands are subtler.
   */
  density?: TableDensity;
  /**
   * Drops the density's minimum width (760 px, `compact` 680 px; `tight` has none), so the table
   * fits a narrow panel and its columns share the container width. A `nowrap` cell can still make
   * the table wider than the container, which then scrolls sideways.
   */
  fit?: boolean;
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
  fit = false,
  layout = "auto",
  busy = false,
  "aria-busy": ariaBusy,
  ...props
}: TableProps) {
  const stickyHeaders = useContext(TableStickyHeadersContext);
  const [container, setContainer] = useState<HTMLDivElement | null>(null);

  return (
    <TableDensityContext.Provider value={density}>
      <TableScrollContainerContext.Provider value={container}>
        <div
          ref={setContainer}
          className={cn(tableContainerVariants({ density, stickyHeaders }), containerClassName)}
        >
          <table
            {...props}
            aria-busy={busy ? true : ariaBusy}
            className={cn(tableVariants({ density, fit, layout, busy }), className)}
          />
        </div>
      </TableScrollContainerContext.Provider>
    </TableDensityContext.Provider>
  );
}
