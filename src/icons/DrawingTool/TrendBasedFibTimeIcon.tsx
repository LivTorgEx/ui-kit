import type { SVGProps } from "react";
import { cn } from "../../utils/cn";
import {
  drawingAnchorProps,
  drawingToolIconSvgProps,
  drawingToolIconVariants,
} from "./drawingToolIcon";

/**
 * Trend-based fib time drawing tool: the three-anchor swing and the time levels it projects.
 * Decorative unless it gets an `aria-label`; works as an `Icon` `icon`.
 */
export function TrendBasedFibTimeIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...drawingToolIconSvgProps}
      aria-hidden={props["aria-label"] ? undefined : true}
      {...props}
      className={cn(drawingToolIconVariants(), className)}
    >
      <path d="M3 19 6 7 9 13M13 3v18M16 3v18M21 3v18" />
      <circle cx="3" cy="19" {...drawingAnchorProps} />
      <circle cx="6" cy="7" {...drawingAnchorProps} />
      <circle cx="9" cy="13" {...drawingAnchorProps} />
    </svg>
  );
}
