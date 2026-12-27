"use client";

import { createContext, useContext } from "react";
import type { ToolbarDragHandleBindings } from "./useToolbarDrag";
import type { ToolbarDensity, ToolbarOrientation } from "./toolbarVariants";

/** Layout of the enclosing `Toolbar`, read by `ToolbarGroup` and `ToolbarSeparator`. */
export interface ToolbarContextValue {
  orientation: ToolbarOrientation;
  density: ToolbarDensity;
  wrap: boolean;
}

export const ToolbarContext = createContext<ToolbarContextValue>({
  orientation: "horizontal",
  density: "default",
  wrap: false,
});

export function useToolbarContext(): ToolbarContextValue {
  return useContext(ToolbarContext);
}

/**
 * The grip bindings of the enclosing floating `Toolbar` when it can be dragged (it has
 * `onOffsetChange`), read by `ToolbarDragHandle`; `null` in any other toolbar.
 */
export const ToolbarDragContext = createContext<ToolbarDragHandleBindings | null>(null);

export function useToolbarDragContext(): ToolbarDragHandleBindings | null {
  return useContext(ToolbarDragContext);
}
