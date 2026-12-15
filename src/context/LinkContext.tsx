"use client";

import { createContext, type ReactNode } from "react";
import type { LinkComponent } from "../hooks/useLinkComponent";
import { DefaultLink } from "../components/Link/DefaultLink";

export const LinkContext = createContext<LinkComponent>(DefaultLink);

export interface LinkProviderProps {
  /**
   * Link component used by every kit link (`TextLink`, `ButtonLink`, `SidebarNav`,
   * `Breadcrumbs`). Define it once at module scope so its identity stays stable.
   */
  component: LinkComponent;
  children: ReactNode;
}

/** Injects the app's router link into kit components. The kit never imports a router. */
export function LinkProvider({ component, children }: LinkProviderProps) {
  return <LinkContext.Provider value={component}>{children}</LinkContext.Provider>;
}
