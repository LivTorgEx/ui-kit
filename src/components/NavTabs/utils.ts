import type { SidebarNavLinkItem } from "../SidebarNav/types";
import { resolveActiveLinkId } from "../SidebarNav/utils";
import type { NavTabItem } from "./types";

/** Widths read from the measure row and the visible list. */
export interface NavTabsMeasurement {
  available: number;
  itemWidths: readonly number[];
  moreWidth: number;
  gap: number;
}

/** Id of the tab that matches `currentPath`, with the `SidebarNav` matching rules. */
export function resolveCurrentNavTabId(
  items: readonly NavTabItem[],
  currentPath: string,
): string | null {
  return resolveActiveLinkId(
    [
      {
        id: "nav-tabs",
        items: items.map(
          ({ id, label, href, match }): SidebarNavLinkItem => ({
            kind: "link",
            id,
            label,
            href,
            match,
          }),
        ),
      },
    ],
    currentPath,
  );
}

/**
 * Reads the available width and the width of every tab from the measure row, whose children are
 * one copy of each tab followed by a copy of the "more" button.
 */
export function measureNavTabs(list: HTMLElement, measure: HTMLElement): NavTabsMeasurement {
  const widths = Array.from(measure.children, (child) => child.getBoundingClientRect().width);
  const moreWidth = widths.pop() ?? 0;
  const gap = Number.parseFloat(getComputedStyle(measure).columnGap);
  return {
    available: list.getBoundingClientRect().width,
    itemWidths: widths,
    moreWidth,
    gap: Number.isFinite(gap) ? gap : 0,
  };
}

export function sameMeasurement(a: NavTabsMeasurement | null, b: NavTabsMeasurement): boolean {
  return (
    a !== null &&
    a.available === b.available &&
    a.moreWidth === b.moreWidth &&
    a.gap === b.gap &&
    a.itemWidths.length === b.itemWidths.length &&
    a.itemWidths.every((width, index) => width === b.itemWidths[index])
  );
}

/**
 * Indexes of the tabs that stay visible; the others move into the "more" menu. Tabs keep their
 * order and fill the row from the start; the current tab always stays visible.
 */
export function fitNavTabs(
  { available, itemWidths, moreWidth, gap }: NavTabsMeasurement,
  currentIndex: number,
): ReadonlySet<number> {
  const rowWidth = (widths: readonly number[]) =>
    widths.reduce((sum, width) => sum + width, 0) + gap * Math.max(0, widths.length - 1);
  const all = itemWidths.map((_, index) => index);

  if (rowWidth(itemWidths) <= available) return new Set(all);

  const pinned = currentIndex >= 0 && currentIndex < itemWidths.length ? [currentIndex] : [];
  const visible: number[] = [];
  for (const index of all) {
    if (index === currentIndex) continue;
    const candidate = [...visible, ...pinned, index].map((i) => itemWidths[i]);
    if (rowWidth([...candidate, moreWidth]) > available) break;
    visible.push(index);
  }
  return new Set([...visible, ...pinned]);
}
