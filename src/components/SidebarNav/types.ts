import type { ReactNode } from "react";

/**
 * How a link matches the current path:
 * - `exact`: only when `currentPath === href`.
 * - `prefix` (default): also for nested paths (`/items` matches `/items/42`, not `/items-archive`).
 *
 * A root link (`href: "/"`) with `prefix` matches every path, so it is active on any path no
 * other link matches (for example a not-found page). Give a home link `match: "exact"`.
 */
export type SidebarNavMatch = "exact" | "prefix";

export interface SidebarNavLinkItem {
  kind: "link";
  id: string;
  label: string;
  href: string;
  /** Decorative icon; hidden from assistive technology. */
  icon?: ReactNode;
  /** Trailing content such as a count `Badge`. */
  badge?: ReactNode;
  match?: SidebarNavMatch;
  /** Open in a new tab with a plain `<a target="_blank">`; never marked active. */
  external?: boolean;
}

export type SidebarNavItem = SidebarNavLinkItem;

export interface SidebarNavSectionData {
  id: string;
  title?: string;
  items: readonly SidebarNavItem[];
}

export interface SidebarNavProps {
  sections: readonly SidebarNavSectionData[];
  /** Current location path (for example the router pathname). Drives the active link. */
  currentPath: string;
  /** Content above the links, for example a product name. */
  header?: ReactNode;
  /** Content below the links, for example the signed-in account. */
  footer?: ReactNode;
  /** Accessible name of the `<nav>` landmark. */
  ariaLabel?: string;
  /** Called after an internal link is clicked, for example to close the mobile drawer. */
  onNavigate?: (href: string) => void;
  /** Screen-reader suffix for external links. */
  externalLabel?: string;
}
