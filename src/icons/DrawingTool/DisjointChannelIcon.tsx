import type { SVGProps } from "react";
import { cn } from "../../utils/cn";
import {
  drawingAnchorProps,
  drawingToolIconSvgProps,
  drawingToolIconVariants,
} from "./drawingToolIcon";

/**
 * Disjoint channel drawing tool: a line through two anchors and a second line with the mirrored
 * slope from the third. Decorative unless it gets an `aria-label`; works as an `Icon` `icon`.
 */
export function DisjointChannelIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...drawingToolIconSvgProps}
      aria-hidden={props["aria-label"] ? undefined : true}
      {...props}
      className={cn(drawingToolIconVariants(), className)}
    >
      <path d="M3 10 21 4M3 14 21 20" />
      <circle cx="6" cy="9" {...drawingAnchorProps} />
      <circle cx="18" cy="5" {...drawingAnchorProps} />
      <circle cx="6" cy="15" {...drawingAnchorProps} />
    </svg>
  );
}
