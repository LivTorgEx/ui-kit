"use client";

import { createContext, useContext } from "react";
import type { TabsOrientation } from "./tabClasses";

/** Layout of the enclosing `Tabs`, read by `Tab` (and so by `TabDropdown`). */
export interface TabsContextValue {
  orientation: TabsOrientation;
}

export const TabsContext = createContext<TabsContextValue>({ orientation: "horizontal" });

export function useTabsContext(): TabsContextValue {
  return useContext(TabsContext);
}
