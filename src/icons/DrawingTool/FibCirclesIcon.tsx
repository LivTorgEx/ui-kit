import type { SVGProps } from "react";
import { cn } from "../../utils/cn";
import {
  drawingAnchorProps,
  drawingToolIconSvgProps,
  drawingToolIconVariants,
} from "./drawingToolIcon";

/**
 * Fib circles drawing tool: concentric circles around the anchor. Decorative unless it gets an
 * `aria-label`; works as an `Icon` `icon`.
 */
export function FibCirclesIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...drawingToolIconSvgProps}
      aria-hidden={props["aria-label"] ? undefined : true}
      {...props}
      className={cn(drawingToolIconVariants(), className)}
    >
      <circle cx="12" cy="12" r="4" />
      <circle cx="12" cy="12" r="7" />
      <circle cx="12" cy="12" r="10" />
      <circle cx="12" cy="12" {...drawingAnchorProps} />
    </svg>
  );
}
