"use client";

import { cva, type VariantProps } from "class-variance-authority";
import { useLinkComponent, type LinkComponentProps } from "../../hooks/useLinkComponent";
import { InjectedLink } from "./InjectedLink";

const textLinkVariants = cva(
  "rounded-sm underline-offset-2 transition-colors hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/60",
  {
    variants: {
      tone: {
        accent: "text-teal-700 hover:text-teal-800 dark:text-teal-300 dark:hover:text-teal-200",
        muted: "text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100",
      },
    },
    defaultVariants: {
      tone: "accent",
    },
  },
);

export type TextLinkTone = NonNullable<VariantProps<typeof textLinkVariants>["tone"]>;

export interface TextLinkProps extends Omit<LinkComponentProps, "className"> {
  tone?: TextLinkTone;
  /** Open in a new tab with a plain `<a target="_blank">` instead of the injected link. */
  external?: boolean;
  /** Screen-reader suffix for external links. */
  externalLabel?: string;
}

export function TextLink({
  tone = "accent",
  external = false,
  externalLabel = "(opens in new tab)",
  children,
  ...props
}: TextLinkProps) {
  const linkComponent = useLinkComponent();
  const className = textLinkVariants({ tone });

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
