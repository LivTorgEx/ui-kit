"use client";

import { useId } from "react";
import { SidebarNavLink } from "./SidebarNavLink";
import type { SidebarNavSectionData } from "./types";

export interface SidebarNavSectionProps {
  section: SidebarNavSectionData;
  activeId: string | null;
  onNavigate?: (href: string) => void;
  externalLabel: string;
}

export function SidebarNavSection({
  section,
  activeId,
  onNavigate,
  externalLabel,
}: SidebarNavSectionProps) {
  const titleId = useId();

  return (
    <div className="flex flex-col gap-2">
      {section.title ? (
        <h2
          id={titleId}
          className="px-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-gray-500"
        >
          {section.title}
        </h2>
      ) : null}
      <ul className="flex flex-col gap-0.5" aria-labelledby={section.title ? titleId : undefined}>
        {section.items.map((item) => (
          <li key={item.id}>
            <SidebarNavLink
              item={item}
              active={item.id === activeId}
              onNavigate={onNavigate}
              externalLabel={externalLabel}
            />
          </li>
        ))}
      </ul>
    </div>
  );
}
