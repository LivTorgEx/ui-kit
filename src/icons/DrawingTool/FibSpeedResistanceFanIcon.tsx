import type { SVGProps } from "react";
import { cn } from "../../utils/cn";
import {
  drawingAnchorProps,
  drawingToolIconSvgProps,
  drawingToolIconVariants,
} from "./drawingToolIcon";

/**
 * Fib speed resistance fan drawing tool: rays from the anchor through the level grid of its box.
 * Decorative unless it gets an `aria-label`; works as an `Icon` `icon`.
 */
export function FibSpeedResistanceFanIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...drawingToolIconSvgProps}
      aria-hidden={props["aria-label"] ? undefined : true}
      {...props}
      className={cn(drawingToolIconVariants(), className)}
    >
      <path d="M4 4h16v16M4 20 20 4M4 20 20 9M4 20 20 14M4 20 15 4M4 20 10 4" />
      <circle cx="4" cy="20" {...drawingAnchorProps} />
    </svg>
  );
}
