"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { Menu } from "lucide-react";
import { Button } from "../Button/Button";
import { Drawer } from "../Drawer/Drawer";
import { Text } from "../Text/Text";

export interface AppShellProps {
  /** Navigation column, usually `SidebarNav`. Rendered in a sticky aside from `lg`, in a drawer below. */
  sidebar: ReactNode;
  /** Content of the sticky top bar, next to the mobile menu button. */
  topbar?: ReactNode;
  children: ReactNode;
  /** Whether the mobile navigation drawer (below `lg`) is open. */
  mobileNavOpen: boolean;
  onMobileNavOpenChange: (open: boolean) => void;
  /** Accessible name of the mobile menu button. */
  mobileNavLabel?: string;
  /** Title of the mobile navigation drawer; with a title the drawer also shows its close button. */
  mobileNavTitle?: string;
  /** Text of the skip link (the first focusable element). */
  skipLinkLabel?: string;
  /** Id of the `<main>` element the skip link targets. */
  mainId?: string;
}

/** Matches Tailwind's `lg` breakpoint, where the sidebar is always visible. */
const DESKTOP_QUERY = "(min-width: 64rem)";

/**
 * Application layout: sidebar, top bar, and main content. From `lg` the sidebar is a sticky
 * column; below `lg` it opens in a left `Drawer` from the top bar menu button.
 */
export function AppShell({
  sidebar,
  topbar,
  children,
  mobileNavOpen,
  onMobileNavOpenChange,
  mobileNavLabel = "Open navigation",
  mobileNavTitle = "Navigation",
  skipLinkLabel = "Skip to content",
  mainId = "main-content",
}: AppShellProps) {
  const mobileNavId = useId();
  const mobileNavRef = useRef<HTMLDivElement>(null);
  const mainRef = useRef<HTMLElement>(null);

  // Move focus into the drawer when it opens and restore it when it closes. When the element
  // that had focus is hidden by then (the menu button after a resize to `lg`), focus `main`.
  useEffect(() => {
    if (!mobileNavOpen) return;
    const previous = document.activeElement;
    const main = mainRef.current;
    mobileNavRef.current?.focus();
    return () => {
      if (previous instanceof HTMLElement && previous.checkVisibility()) previous.focus();
      else main?.focus();
    };
  }, [mobileNavOpen]);

  // Close the drawer when the viewport grows to the desktop layout.
  useEffect(() => {
    if (!mobileNavOpen) return;
    const query = window.matchMedia(DESKTOP_QUERY);
    const closeOnDesktop = () => {
      if (query.matches) onMobileNavOpenChange(false);
    };
    closeOnDesktop();
    query.addEventListener("change", closeOnDesktop);
    return () => query.removeEventListener("change", closeOnDesktop);
  }, [mobileNavOpen, onMobileNavOpenChange]);

  return (
    <div>
      <a
        href={`#${mainId}`}
        inert={mobileNavOpen}
        className="fixed left-4 top-2 z-[70] -translate-y-[200%] rounded-md bg-emerald-400 px-3 py-2 text-sm font-semibold text-emerald-950 focus:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/60 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-950"
      >
        {skipLinkLabel}
      </a>
      {/* While the drawer is open, everything behind it is inert, so focus stays in the drawer. */}
      <div className="grid min-h-dvh lg:grid-cols-[auto_1fr]" inert={mobileNavOpen}>
        <aside className="sticky top-0 hidden h-dvh w-64 flex-col overflow-y-auto border-r border-gray-200 bg-white lg:flex dark:border-gray-800 dark:bg-gray-950">
          {sidebar}
        </aside>
        <div className="flex min-w-0 flex-col">
          <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center gap-3 border-b border-gray-200 bg-white/80 px-4 backdrop-blur lg:px-6 dark:border-gray-800 dark:bg-gray-950/80">
            <div className="lg:hidden">
              <Button
                type="button"
                variant="icon-ghost"
                size="sm"
                aria-label={mobileNavLabel}
                aria-expanded={mobileNavOpen}
                aria-controls={mobileNavId}
                onClick={() => onMobileNavOpenChange(true)}
              >
                <Menu aria-hidden="true" className="h-5 w-5" />
              </Button>
            </div>
            <div className="flex min-w-0 flex-1 items-center gap-3">{topbar}</div>
          </header>
          <main
            id={mainId}
            ref={mainRef}
            tabIndex={-1}
            className="min-w-0 flex-1 scroll-mt-14 p-4 focus:outline-none lg:p-6"
          >
            {children}
          </main>
        </div>
      </div>
      <div className="lg:hidden">
        <Drawer
          open={mobileNavOpen}
          onClose={() => onMobileNavOpenChange(false)}
          title={
            <Text as="span" variant="body-sm" weight="semibold">
              {mobileNavTitle}
            </Text>
          }
          side="left"
          mobileLayout="side"
          widthClassName="sm:max-w-xs"
        >
          <div
            id={mobileNavId}
            ref={mobileNavRef}
            tabIndex={-1}
            className="flex h-full min-h-0 flex-col focus:outline-none"
          >
            {sidebar}
          </div>
        </Drawer>
      </div>
    </div>
  );
}
