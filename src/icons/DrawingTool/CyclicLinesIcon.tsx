import type { SVGProps } from "react";
import { cn } from "../../utils/cn";
import {
  drawingAnchorProps,
  drawingToolIconSvgProps,
  drawingToolIconVariants,
} from "./drawingToolIcon";

/**
 * Cyclic lines drawing tool: vertical lines repeated at the interval between two anchors.
 * Decorative unless it gets an `aria-label`; works as an `Icon` `icon`.
 */
export function CyclicLinesIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...drawingToolIconSvgProps}
      aria-hidden={props["aria-label"] ? undefined : true}
      {...props}
      className={cn(drawingToolIconVariants(), className)}
    >
      <path d="M3 3v18M9 3v18M15 3v18M21 3v18" />
      <circle cx="3" cy="12" {...drawingAnchorProps} />
      <circle cx="9" cy="12" {...drawingAnchorProps} />
    </svg>
  );
}
