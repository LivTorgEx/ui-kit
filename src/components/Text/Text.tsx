import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "../../utils/cn";
import { textVariants } from "./textVariants";

export type TextElement = "p" | "span" | "div" | "label" | "h1" | "h2" | "h3" | "h4" | "h5" | "h6";

export type TextVariant =
  | "body"
  | "body-sm"
  | "caption"
  | "label"
  | "title"
  | "heading"
  | "display"
  | "metric";

export type TextTone =
  | "default"
  | "muted"
  | "subtle"
  | "inverse"
  | "positive"
  | "negative"
  | "loss"
  | "warning";

export type TextWeight = "normal" | "medium" | "semibold" | "bold";
export type TextAlign = "left" | "center" | "right";
/** `tight`: a 16px line, for two text lines stacked inside one 36px control. */
export type TextLeading = "normal" | "tight";

export interface TextProps extends HTMLAttributes<HTMLElement> {
  as?: TextElement;
  variant?: TextVariant;
  tone?: TextTone;
  weight?: TextWeight;
  align?: TextAlign;
  truncate?: boolean;
  leading?: TextLeading;
  children: ReactNode;
}

export function Text({
  as: Component = "p",
  variant = "body",
  tone = "default",
  weight = "normal",
  align = "left",
  truncate = false,
  leading = "normal",
  className,
  children,
  ...props
}: TextProps) {
  return (
    <Component
      {...props}
      className={cn(textVariants({ variant, tone, weight, align, leading, truncate }), className)}
    >
      {children}
    </Component>
  );
}
