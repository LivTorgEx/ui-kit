"use client";

import { SidebarNavSection } from "./SidebarNavSection";
import type { SidebarNavProps } from "./types";
import { resolveActiveLinkId } from "./utils";

/**
 * Sidebar navigation with flat sections. Links render through the `LinkProvider` component;
 * the active link (longest matching `href`) gets `aria-current="page"`. Keyboard: native Tab
 * and Enter.
 */
export function SidebarNav({
  sections,
  currentPath,
  header,
  footer,
  ariaLabel = "Main",
  onNavigate,
  externalLabel = "(opens in new tab)",
}: SidebarNavProps) {
  const activeId = resolveActiveLinkId(sections, currentPath);

  return (
    <div className="flex h-full min-h-0 w-full flex-col">
      {header ? (
        <div className="shrink-0 border-b border-gray-200 px-4 py-3 dark:border-gray-800">
          {header}
        </div>
      ) : null}
      <nav aria-label={ariaLabel} className="min-h-0 flex-1 overflow-y-auto px-3 py-4">
        <div className="flex flex-col gap-6">
          {sections.map((section) => (
            <SidebarNavSection
              key={section.id}
              section={section}
              activeId={activeId}
              onNavigate={onNavigate}
              externalLabel={externalLabel}
            />
          ))}
        </div>
      </nav>
      {footer ? (
        <div className="shrink-0 border-t border-gray-200 px-4 py-3 dark:border-gray-800">
          {footer}
        </div>
      ) : null}
    </div>
  );
}
