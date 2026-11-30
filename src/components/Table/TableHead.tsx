"use client";

import { useContext, type ComponentPropsWithoutRef } from "react";
import { cn } from "../../utils/cn";
import { TableDensityContext } from "./TableDensityContext";
import { tableHeadVariants } from "./tableVariants";

export function TableHead({ className, ...props }: ComponentPropsWithoutRef<"thead">) {
  const density = useContext(TableDensityContext);
  return <thead {...props} className={cn(tableHeadVariants({ density }), className)} />;
}
