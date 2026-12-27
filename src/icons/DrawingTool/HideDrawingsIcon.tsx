import type { SVGProps } from "react";
import { cn } from "../../utils/cn";
import { drawingToolIconSvgProps, drawingToolIconVariants } from "./drawingToolIcon";

/**
 * Hide drawings option: an eye with a pencil. Decorative unless it gets an `aria-label`; works as
 * an `Icon` `icon`.
 */
export function HideDrawingsIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...drawingToolIconSvgProps}
      aria-hidden={props["aria-label"] ? undefined : true}
      {...props}
      className={cn(drawingToolIconVariants(), className)}
    >
      <path d="M2 9s2.5-5 7-5 7 5 7 5-2.5 5-7 5-7-5-7-5z" />
      <circle cx="9" cy="9" r="2" />
      <path d="M19.5 14.5a1.41 1.41 0 0 1 2 2L17 21l-2.5.5.5-2.5z" />
    </svg>
  );
}
