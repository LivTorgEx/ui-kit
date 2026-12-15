"use client";

import type { MouseEvent } from "react";
import { useLinkComponent } from "../../hooks/useLinkComponent";
import { InjectedLink } from "../Link/InjectedLink";
import { navItemVariants } from "./sidebarNavVariants";
import type { SidebarNavLinkItem } from "./types";
import { isPlainPrimaryClick } from "./utils";

export interface SidebarNavLinkProps {
  item: SidebarNavLinkItem;
  active: boolean;
  onNavigate?: (href: string) => void;
  externalLabel: string;
}

export function SidebarNavLink({ item, active, onNavigate, externalLabel }: SidebarNavLinkProps) {
  const linkComponent = useLinkComponent();
  const className = navItemVariants({ active });
  const body = (
    <>
      {item.icon ? (
        <span
          aria-hidden="true"
          className="flex h-5 w-5 shrink-0 items-center justify-center [&>svg]:h-4 [&>svg]:w-4"
        >
          {item.icon}
        </span>
      ) : null}
      <span className="min-w-0 flex-1 truncate">{item.label}</span>
      {item.badge ? <span className="flex shrink-0 items-center">{item.badge}</span> : null}
    </>
  );

  if (item.external) {
    return (
      <a href={item.href} target="_blank" rel="noopener noreferrer" className={className}>
        {body}
        <span className="sr-only"> {externalLabel}</span>
      </a>
    );
  }

  return (
    <InjectedLink
      component={linkComponent}
      href={item.href}
      className={className}
      aria-current={active ? "page" : undefined}
      onClick={
        onNavigate
          ? (event: MouseEvent<HTMLAnchorElement>) => {
              // Modified clicks open a new tab or window; the current page does not navigate.
              if (isPlainPrimaryClick(event)) onNavigate(item.href);
            }
          : undefined
      }
    >
      {body}
    </InjectedLink>
  );
}
