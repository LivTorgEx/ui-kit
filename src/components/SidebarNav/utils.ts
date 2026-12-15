import type { MouseEvent } from "react";
import type { SidebarNavLinkItem, SidebarNavSectionData } from "./types";

function matchesPath(item: SidebarNavLinkItem, currentPath: string): boolean {
  if (currentPath === item.href) return true;
  if ((item.match ?? "prefix") === "exact") return false;
  const prefix = item.href.endsWith("/") ? item.href : `${item.href}/`;
  return currentPath.startsWith(prefix);
}

/**
 * Returns the id of the link that matches `currentPath`. When several links match, the one
 * with the longest `href` wins. External links never match.
 */
export function resolveActiveLinkId(
  sections: readonly SidebarNavSectionData[],
  currentPath: string,
): string | null {
  let activeId: string | null = null;
  let activeLength = -1;

  for (const section of sections) {
    for (const item of section.items) {
      if (item.external || !matchesPath(item, currentPath)) continue;
      if (item.href.length > activeLength) {
        activeId = item.id;
        activeLength = item.href.length;
      }
    }
  }

  return activeId;
}

/**
 * True for a primary-button click without modifier keys, the only click that navigates the
 * current page. Ctrl, Cmd, Shift, or Alt clicks open a new tab or window, or download.
 */
export function isPlainPrimaryClick(event: MouseEvent<HTMLAnchorElement>): boolean {
  return event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
}
