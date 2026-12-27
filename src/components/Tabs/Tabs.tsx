"use client";

import { useMemo, useRef, type HTMLAttributes, type KeyboardEvent, type ReactNode } from "react";
import { cn } from "../../utils/cn";
import { ToolbarScrollButton } from "../Toolbar/ToolbarScrollButton";
import { toolbarViewportVariants } from "../Toolbar/toolbarVariants";
import { useToolbarScroll } from "../Toolbar/useToolbarScroll";
import { tabListVariants, tabScrollContentVariants } from "./tabClasses";
import { TabsContext } from "./tabsContext";
import { tabMoveIndex } from "./tabsNavigation";
import { useSelectedTabInView } from "./useSelectedTabInView";

interface TabsBaseProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  ariaLabel: string;
}

export interface HorizontalTabsProps extends TabsBaseProps {
  /** `horizontal` (default): a row of tabs; Left / Right arrows move between them. */
  orientation?: "horizontal";
  /** The row fills its container's width (default `true`). */
  fullWidth?: boolean;
  /**
   * Scroll the tabs sideways when they do not fit, without a visible scrollbar, with the
   * toolbar's scroll arrows: while they do not fit, an arrow at each end of the row scrolls them,
   * shown while tabs are hidden on its side. The wheel, touch and keyboard focus scroll them too,
   * and the selected tab is kept in view. The row takes its width from its parent, so give the
   * parent a bounded width.
   */
  scroll?: boolean;
}

export interface VerticalTabsProps extends TabsBaseProps {
  /**
   * `vertical`: a column of tabs, as wide as its widest tab, with each tab as wide as the column
   * (for example the section list at the left of a settings dialog); Up / Down arrows move
   * between them.
   */
  orientation: "vertical";
  fullWidth?: never;
  scroll?: never;
}

export type TabsProps = HorizontalTabsProps | VerticalTabsProps;

/**
 * Tab list (`aria-orientation` follows `orientation`). The arrows along the orientation, Home and
 * End move to another tab and select it; a tab that opens a menu (`TabDropdown`) only receives
 * focus. With `scroll` a row of tabs scrolls inside a row too short for them, with an arrow at
 * each end.
 */
export function Tabs({
  children,
  ariaLabel,
  orientation = "horizontal",
  fullWidth = true,
  scroll = false,
  className,
  onKeyDown,
  ...props
}: TabsProps) {
  const context = useMemo(() => ({ orientation }), [orientation]);
  const scrolls = scroll && orientation === "horizontal";
  const listRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const scrolling = useToolbarScroll({
    toolbarRef: listRef,
    viewportRef,
    contentRef,
    orientation: "horizontal",
    enabled: scrolls,
    onMetrics: undefined,
  });
  useSelectedTabInView({ viewportRef, contentRef, enabled: scrolls });

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented) return;

    const { target } = event;
    if (!(target instanceof Node)) return;
    const tabs = Array.from(
      event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]:not(:disabled)'),
    );
    const current = tabs.findIndex((tab) => tab.contains(target));
    if (current < 0) return;

    const next = tabMoveIndex(event.key, orientation, current, tabs.length);
    if (next === null) return;

    event.preventDefault();
    const tab = tabs[next];
    tab.focus();
    if (!tab.hasAttribute("aria-haspopup")) tab.click();
  };

  return (
    <TabsContext.Provider value={context}>
      <div
        {...props}
        ref={listRef}
        role="tablist"
        aria-label={ariaLabel}
        aria-orientation={orientation}
        onKeyDown={handleKeyDown}
        className={cn(tabListVariants({ orientation, fullWidth, scroll: scrolls }), className)}
      >
        {scrolls ? (
          <>
            {scrolling.state.overflow ? (
              <ToolbarScrollButton
                orientation="horizontal"
                direction="back"
                available={scrolling.state.back}
                onScroll={scrolling.scroll}
              />
            ) : null}
            <div
              ref={viewportRef}
              className={toolbarViewportVariants({ orientation: "horizontal" })}
              onScroll={scrolling.update}
            >
              <div ref={contentRef} className={tabScrollContentVariants()}>
                {children}
              </div>
            </div>
            {scrolling.state.overflow ? (
              <ToolbarScrollButton
                orientation="horizontal"
                direction="forward"
                available={scrolling.state.forward}
                onScroll={scrolling.scroll}
              />
            ) : null}
          </>
        ) : (
          children
        )}
      </div>
    </TabsContext.Provider>
  );
}
