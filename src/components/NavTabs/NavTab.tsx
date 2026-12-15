"use client";

import { useLinkComponent } from "../../hooks/useLinkComponent";
import { cn } from "../../utils/cn";
import { Badge } from "../Badge/Badge";
import { buttonVariants } from "../Button/buttonVariants";
import { InjectedLink } from "../Link/InjectedLink";
import { navTabVariants } from "./navTabsVariants";
import type { NavTabSize } from "./types";

export interface NavTabProps {
  href: string;
  label: string;
  /** Count shown after the label. */
  count?: number;
  /** The tab of the current page: `aria-current="page"` and the selected style. */
  current: boolean;
  size?: NavTabSize;
}

/**
 * One link tab with the kit tab style. It is a real link (through the `LinkProvider` component),
 * so open in new tab and middle-click work. `NavTabs` renders these from its `items`.
 */
export function NavTab({ href, label, count, current, size = "sm" }: NavTabProps) {
  const linkComponent = useLinkComponent();

  return (
    <InjectedLink
      component={linkComponent}
      href={href}
      aria-current={current ? "page" : undefined}
      className={cn(
        buttonVariants({
          variant: current ? "tab-selected" : "tab",
          size,
          rounded: "none",
          block: false,
        }),
        navTabVariants(),
      )}
    >
      {label}
      {count !== undefined ? <Badge variant="neutral">{count}</Badge> : null}
    </InjectedLink>
  );
}
