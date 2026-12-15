import type { SidebarNavMatch } from "../SidebarNav/types";

export type NavTabSize = "sm" | "md";

export interface NavTabItem {
  id: string;
  label: string;
  /** Path or URL the tab links to. */
  href: string;
  /** Count shown after the label, for example the number of rows on that page. */
  count?: number;
  /**
   * How the tab matches the current path, as in `SidebarNav`: `prefix` (default) also matches
   * nested paths; `exact` only the path itself. The longest matching `href` is current.
   */
  match?: SidebarNavMatch;
}

export interface NavTabsProps {
  items: readonly NavTabItem[];
  /** Current location path (for example the router pathname). Drives the current tab. */
  currentPath: string;
  /**
   * Id of the current tab, which overrides the match on `currentPath`; `null` marks no tab as
   * current. Use it when tabs differ only in their query, for example list views.
   */
  currentId?: string | null;
  /** Accessible name of the `<nav>` landmark. */
  ariaLabel: string;
  size?: NavTabSize;
  /** Label of the menu button that holds the tabs that do not fit. */
  moreLabel?: string;
}
