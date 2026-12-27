import type { SVGProps } from "react";
import { cn } from "../../utils/cn";
import {
  drawingAnchorProps,
  drawingToolIconSvgProps,
  drawingToolIconVariants,
} from "./drawingToolIcon";

/**
 * Fib speed resistance arcs drawing tool: concentric arcs around the anchor. Decorative unless it
 * gets an `aria-label`; works as an `Icon` `icon`.
 */
export function FibSpeedResistanceArcsIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...drawingToolIconSvgProps}
      aria-hidden={props["aria-label"] ? undefined : true}
      {...props}
      className={cn(drawingToolIconVariants(), className)}
    >
      <path d="M8 17a4 4 0 0 1 8 0M5 17a7 7 0 0 1 14 0M2 17a10 10 0 0 1 20 0" />
      <circle cx="12" cy="17" {...drawingAnchorProps} />
    </svg>
  );
}
