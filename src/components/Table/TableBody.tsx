"use client";

import { useContext, type ComponentPropsWithoutRef } from "react";
import { cn } from "../../utils/cn";
import { TableDensityContext } from "./TableDensityContext";
import { tableBodyVariants } from "./tableVariants";

export function TableBody({ className, ...props }: ComponentPropsWithoutRef<"tbody">) {
  const density = useContext(TableDensityContext);
  return <tbody {...props} className={cn(tableBodyVariants({ density }), className)} />;
}
