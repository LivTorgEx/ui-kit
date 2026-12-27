import type { SVGProps } from "react";
import { cn } from "../../utils/cn";
import {
  drawingAnchorProps,
  drawingToolIconSvgProps,
  drawingToolIconVariants,
} from "./drawingToolIcon";

/**
 * Fib wedge drawing tool: two rays from the anchor with the level arcs between them. Decorative
 * unless it gets an `aria-label`; works as an `Icon` `icon`.
 */
export function FibWedgeIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...drawingToolIconSvgProps}
      aria-hidden={props["aria-label"] ? undefined : true}
      {...props}
      className={cn(drawingToolIconVariants(), className)}
    >
      <path d="M4 20 20.42 15.6M4 20 11.18 4.59M10.76 18.19A7 7 0 0 0 6.96 13.66M15.59 16.89A12 12 0 0 0 9.07 9.12" />
      <circle cx="4" cy="20" {...drawingAnchorProps} />
    </svg>
  );
}
