import type { SVGProps } from "react";
import { cn } from "../../utils/cn";
import {
  drawingAnchorProps,
  drawingToolIconSvgProps,
  drawingToolIconVariants,
} from "./drawingToolIcon";

/**
 * Fib channel drawing tool: a base line through two anchors and its parallels at the levels.
 * Decorative unless it gets an `aria-label`; works as an `Icon` `icon`.
 */
export function FibChannelIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...drawingToolIconSvgProps}
      aria-hidden={props["aria-label"] ? undefined : true}
      {...props}
      className={cn(drawingToolIconVariants(), className)}
    >
      <path d="M3 11 11 3M3 17 17 3M5 21 21 5M11 21 21 11" />
      <circle cx="5" cy="9" {...drawingAnchorProps} />
      <circle cx="9" cy="5" {...drawingAnchorProps} />
    </svg>
  );
}
