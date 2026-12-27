"use client";

import { createContext, type ReactNode } from "react";

/**
 * Pixels at each viewport edge that the app covers with a fixed bar drawn above kit overlays,
 * such as a phone's bottom navigation. A missing edge is 0.
 */
export interface OverlayInsets {
  top?: number;
  right?: number;
  bottom?: number;
  left?: number;
}

const NO_INSETS: OverlayInsets = {};

export const OverlayInsetsContext = createContext<OverlayInsets>(NO_INSETS);

export interface OverlayInsetsProviderProps {
  /** Keep the object stable (memoise it): open overlays lay out again when it changes. */
  insets: OverlayInsets;
  children: ReactNode;
}

/**
 * Tells kit popovers and menus which viewport edges the app's fixed bars cover. They treat the
 * bar's edge as the viewport edge: they flip, shift and cap their height there (a taller menu
 * scrolls its rows), so no row ends up under the bar.
 */
export function OverlayInsetsProvider({ insets, children }: OverlayInsetsProviderProps) {
  return <OverlayInsetsContext.Provider value={insets}>{children}</OverlayInsetsContext.Provider>;
}
