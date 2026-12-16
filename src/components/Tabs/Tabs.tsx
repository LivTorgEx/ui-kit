import type { HTMLAttributes, KeyboardEvent, ReactNode } from "react";
import { cn } from "../../utils/cn";

export interface TabsProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  ariaLabel: string;
  fullWidth?: boolean;
}

/** Next tab index for an arrow / Home / End key, or `null` for any other key. */
function nextTabIndex(key: string, current: number, count: number): number | null {
  switch (key) {
    case "ArrowRight":
      return (current + 1) % count;
    case "ArrowLeft":
      return (current - 1 + count) % count;
    case "Home":
      return 0;
    case "End":
      return count - 1;
    default:
      return null;
  }
}

/**
 * Tab list. Left / Right arrows, Home and End move to another tab and select it; a tab that
 * opens a menu (`TabDropdown`) only receives focus.
 */
export function Tabs({
  children,
  ariaLabel,
  fullWidth = true,
  className,
  onKeyDown,
  ...props
}: TabsProps) {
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

    const next = nextTabIndex(event.key, current, tabs.length);
    if (next === null) return;

    event.preventDefault();
    const tab = tabs[next];
    tab.focus();
    if (!tab.hasAttribute("aria-haspopup")) tab.click();
  };

  return (
    <div
      {...props}
      role="tablist"
      aria-label={ariaLabel}
      aria-orientation="horizontal"
      onKeyDown={handleKeyDown}
      className={cn("flex min-w-0 gap-1 overflow-x-auto", fullWidth && "w-full", className)}
    >
      {children}
    </div>
  );
}
