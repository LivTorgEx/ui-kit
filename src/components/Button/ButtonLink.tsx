"use client";

import type { ReactNode } from "react";
import { useLinkComponent, type LinkComponentProps } from "../../hooks/useLinkComponent";
import { InjectedLink } from "../Link/InjectedLink";
import type { ButtonRadius, ButtonSize, ButtonVariant } from "./Button";
import { buttonVariants } from "./buttonVariants";

export interface ButtonLinkProps extends Omit<LinkComponentProps, "className"> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  rounded?: ButtonRadius;
  /** Open in a new tab with a plain `<a target="_blank">` instead of the injected link. */
  external?: boolean;
  /** Screen-reader suffix for external links. */
  externalLabel?: string;
  children: ReactNode;
}

/** A link styled exactly like `Button`; navigation goes through the `LinkProvider` component. */
export function ButtonLink({
  variant = "primary",
  size = "md",
  rounded = "md",
  external = false,
  externalLabel = "(opens in new tab)",
  children,
  ...props
}: ButtonLinkProps) {
  const linkComponent = useLinkComponent();
  const className = buttonVariants({ variant, size, rounded, block: false });

  if (external) {
    return (
      <a {...props} target="_blank" rel="noopener noreferrer" className={className}>
        {children}
        <span className="sr-only"> {externalLabel}</span>
      </a>
    );
  }

  return (
    <InjectedLink {...props} component={linkComponent} className={className}>
      {children}
    </InjectedLink>
  );
}
