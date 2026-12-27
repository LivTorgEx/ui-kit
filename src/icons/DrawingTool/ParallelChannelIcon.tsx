import type { SVGProps } from "react";
import { cn } from "../../utils/cn";
import {
  drawingAnchorProps,
  drawingToolIconSvgProps,
  drawingToolIconVariants,
} from "./drawingToolIcon";

/**
 * Parallel channel drawing tool: a line through two anchors and its parallel through the third.
 * Decorative unless it gets an `aria-label`; works as an `Icon` `icon`.
 */
export function ParallelChannelIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...drawingToolIconSvgProps}
      aria-hidden={props["aria-label"] ? undefined : true}
      {...props}
      className={cn(drawingToolIconVariants(), className)}
    >
      <path d="M3 13 13 3M11 21 21 11" />
      <circle cx="5" cy="11" {...drawingAnchorProps} />
      <circle cx="11" cy="5" {...drawingAnchorProps} />
      <circle cx="19" cy="13" {...drawingAnchorProps} />
    </svg>
  );
}
