"use client";

import type { ReactNode } from "react";
import { cva } from "class-variance-authority";
import { ChevronRight } from "lucide-react";
import { useLinkComponent } from "../../hooks/useLinkComponent";
import { InjectedLink } from "../Link/InjectedLink";

const breadcrumbItemVariants = cva("block max-w-64 truncate rounded-sm", {
  variants: {
    kind: {
      link: "text-gray-500 transition-colors hover:text-gray-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/60 dark:text-gray-400 dark:hover:text-gray-100",
      text: "text-gray-500 dark:text-gray-400",
      current: "font-medium text-gray-900 dark:text-gray-100",
    },
  },
});

export interface BreadcrumbItem {
  id: string;
  label: ReactNode;
  /** Ignored on the last item, which is the current page. */
  href?: string;
}

export interface BreadcrumbsProps {
  items: readonly BreadcrumbItem[];
  /** Accessible name of the `<nav>` landmark. */
  ariaLabel?: string;
}

/**
 * Breadcrumb trail. Links render through the `LinkProvider` component; the last item is the
 * current page (`aria-current="page"`) and renders as text.
 */
export function Breadcrumbs({ items, ariaLabel = "Breadcrumb" }: BreadcrumbsProps) {
  const linkComponent = useLinkComponent();
  const lastIndex = items.length - 1;

  return (
    <nav aria-label={ariaLabel}>
      <ol className="flex flex-wrap items-center gap-1.5 text-sm">
        {items.map((item, index) => {
          const current = index === lastIndex;
          return (
            <li key={item.id} className="flex min-w-0 items-center gap-1.5">
              {index > 0 ? (
                <ChevronRight
                  aria-hidden="true"
                  className="h-3.5 w-3.5 shrink-0 text-gray-400 dark:text-gray-600"
                />
              ) : null}
              {current ? (
                <span aria-current="page" className={breadcrumbItemVariants({ kind: "current" })}>
                  {item.label}
                </span>
              ) : item.href !== undefined ? (
                <InjectedLink
                  component={linkComponent}
                  href={item.href}
                  className={breadcrumbItemVariants({ kind: "link" })}
                >
                  {item.label}
                </InjectedLink>
              ) : (
                <span className={breadcrumbItemVariants({ kind: "text" })}>{item.label}</span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
