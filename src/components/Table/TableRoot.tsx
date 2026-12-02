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
  density?: TableDensity;
  layout?: TableLayout;
}

export function Table({
  className,
  containerClassName,
  density = "default",
  layout = "auto",
  ...props
}: TableProps) {
  const stickyHeaders = useContext(TableStickyHeadersContext);

  return (
    <TableDensityContext.Provider value={density}>
      <div className={cn(tableContainerVariants({ density, stickyHeaders }), containerClassName)}>
        <table {...props} className={cn(tableVariants({ density, layout }), className)} />
      </div>
    </TableDensityContext.Provider>
  );
}
