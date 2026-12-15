"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { ChevronDown } from "lucide-react";
import { ActionMenu, type ActionMenuEntry } from "../ActionMenu/ActionMenu";
import { Badge } from "../Badge/Badge";
import { Button } from "../Button/Button";
import { NavTab } from "./NavTab";
import { navTabVariants, navTabsListVariants, navTabsMeasureVariants } from "./navTabsVariants";
import type { NavTabsProps } from "./types";
import {
  fitNavTabs,
  measureNavTabs,
  resolveCurrentNavTabId,
  sameMeasurement,
  type NavTabsMeasurement,
} from "./utils";

export type { NavTabItem, NavTabSize, NavTabsProps } from "./types";

/**
 * Tabs that are page links (one URL per tab): a `<nav>` of real links through the `LinkProvider`
 * component, the current one with `aria-current="page"` (matched on `currentPath`, or set by
 * `currentId`). Use `Tabs` for in-page panels that do not change the URL. Tabs that do not fit
 * move into a "more" menu; the current tab stays visible. Keyboard: native Tab and Enter.
 */
export function NavTabs({
  items,
  currentPath,
  currentId: currentIdOverride,
  ariaLabel,
  size = "sm",
  moreLabel = "More",
}: NavTabsProps) {
  const listRef = useRef<HTMLUListElement>(null);
  const measureRef = useRef<HTMLDivElement>(null);
  const [measurement, setMeasurement] = useState<NavTabsMeasurement | null>(null);

  useLayoutEffect(() => {
    const list = listRef.current;
    const measure = measureRef.current;
    if (!list || !measure) return;

    const observer = new ResizeObserver(() => {
      const next = measureNavTabs(list, measure);
      // Render before the browser paints, so tabs that do not fit never flash.
      flushSync(() =>
        setMeasurement((current) => (sameMeasurement(current, next) ? current : next)),
      );
    });
    observer.observe(list);
    observer.observe(measure);
    return () => observer.disconnect();
  }, []);

  const currentId =
    currentIdOverride !== undefined
      ? currentIdOverride
      : resolveCurrentNavTabId(items, currentPath);
  const currentIndex = items.findIndex((item) => item.id === currentId);
  // Until the first measurement (and after the item count changes) every tab is shown.
  const visibleIndexes =
    measurement !== null && measurement.itemWidths.length === items.length
      ? fitNavTabs(measurement, currentIndex)
      : null;
  const visibleItems = items.filter((_, index) => visibleIndexes?.has(index) ?? true);
  const overflowItems = items.filter((_, index) => !(visibleIndexes?.has(index) ?? true));
  const overflowEntries: ActionMenuEntry[] = overflowItems.map((item) => ({
    kind: "link",
    id: item.id,
    href: item.href,
    label:
      item.count !== undefined ? (
        <span className="flex items-center gap-2">
          {item.label}
          <Badge variant="neutral">{item.count}</Badge>
        </span>
      ) : (
        item.label
      ),
  }));

  const moreButton = (
    <Button type="button" variant="tab" size={size} rounded="none" className={navTabVariants()}>
      {moreLabel}
      <ChevronDown aria-hidden="true" className="h-3 w-3" />
    </Button>
  );

  return (
    <nav aria-label={ariaLabel} className="relative w-full min-w-0 overflow-hidden">
      <ul ref={listRef} className={navTabsListVariants()}>
        {visibleItems.map((item) => (
          <li key={item.id} className="flex">
            <NavTab
              href={item.href}
              label={item.label}
              count={item.count}
              current={item.id === currentId}
              size={size}
            />
          </li>
        ))}
        {overflowEntries.length > 0 ? (
          <li className="flex">
            <ActionMenu
              items={overflowEntries}
              label={moreLabel}
              align="end"
              size={size === "sm" ? "compact" : "default"}
              renderTrigger={() => moreButton}
            />
          </li>
        ) : null}
      </ul>
      <div ref={measureRef} aria-hidden="true" inert className={navTabsMeasureVariants()}>
        {items.map((item) => (
          <NavTab
            key={item.id}
            href={item.href}
            label={item.label}
            count={item.count}
            current={false}
            size={size}
          />
        ))}
        {moreButton}
      </div>
    </nav>
  );
}
