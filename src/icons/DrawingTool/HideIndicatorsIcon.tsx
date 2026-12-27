import type { SVGProps } from "react";
import { cn } from "../../utils/cn";
import { drawingToolIconSvgProps, drawingToolIconVariants } from "./drawingToolIcon";

/**
 * Hide indicators option: an eye with an indicator line. Decorative unless it gets an `aria-label`;
 * works as an `Icon` `icon`.
 */
export function HideIndicatorsIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...drawingToolIconSvgProps}
      aria-hidden={props["aria-label"] ? undefined : true}
      {...props}
      className={cn(drawingToolIconVariants(), className)}
    >
      <path d="M2 9s2.5-5 7-5 7 5 7 5-2.5 5-7 5-7-5-7-5z" />
      <circle cx="9" cy="9" r="2" />
      <path d="M14 21l2.5-3.5 2.5 2 3-4.5" />
    </svg>
  );
}
