"use client";

import { type ReactNode } from "react";
import { TableStickyHeadersContext } from "./TableStickyHeadersContext";

export interface StickyTableHeadersProps {
  children: ReactNode;
}

export function StickyTableHeaders({ children }: StickyTableHeadersProps) {
  return <TableStickyHeadersContext.Provider value>{children}</TableStickyHeadersContext.Provider>;
}
