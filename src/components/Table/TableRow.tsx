"use client";

import { useContext, type ComponentPropsWithoutRef } from "react";
import { cn } from "../../utils/cn";
import { TableDensityContext } from "./TableDensityContext";
import { tableRowVariants } from "./tableVariants";

export interface TableRowProps extends ComponentPropsWithoutRef<"tr"> {
  interactive?: boolean;
}

export function TableRow({ className, interactive = false, ...props }: TableRowProps) {
  const density = useContext(TableDensityContext);
  return <tr {...props} className={cn(tableRowVariants({ density, interactive }), className)} />;
}
