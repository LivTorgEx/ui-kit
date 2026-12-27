import type { SVGProps } from "react";
import { cn } from "../../utils/cn";
import {
  drawingAnchorProps,
  drawingToolIconSvgProps,
  drawingToolIconVariants,
} from "./drawingToolIcon";

/**
 * Trend-based fib extension drawing tool: the three-anchor swing and the extension levels it
 * projects. Decorative unless it gets an `aria-label`; works as an `Icon` `icon`.
 */
export function TrendBasedFibExtensionIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...drawingToolIconSvgProps}
      aria-hidden={props["aria-label"] ? undefined : true}
      {...props}
      className={cn(drawingToolIconVariants(), className)}
    >
      <path d="M4 19 7 7 10 13M13 4h8M13 9h8M13 14h8M13 19h8" />
      <circle cx="4" cy="19" {...drawingAnchorProps} />
      <circle cx="7" cy="7" {...drawingAnchorProps} />
      <circle cx="10" cy="13" {...drawingAnchorProps} />
    </svg>
  );
}
