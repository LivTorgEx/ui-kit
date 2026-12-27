import type { SVGProps } from "react";
import { cn } from "../../utils/cn";
import { drawingToolIconSvgProps, drawingToolIconVariants } from "./drawingToolIcon";

/**
 * Hide positions and orders option: an eye with an order line and its label. Decorative unless it
 * gets an `aria-label`; works as an `Icon` `icon`.
 */
export function HidePositionsAndOrdersIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...drawingToolIconSvgProps}
      aria-hidden={props["aria-label"] ? undefined : true}
      {...props}
      className={cn(drawingToolIconVariants(), className)}
    >
      <path d="M2 9s2.5-5 7-5 7 5 7 5-2.5 5-7 5-7-5-7-5z" />
      <circle cx="9" cy="9" r="2" />
      <rect x="14" y="16" width="4" height="5" rx="1" />
      <path d="M18 18.5h4" />
    </svg>
  );
}
