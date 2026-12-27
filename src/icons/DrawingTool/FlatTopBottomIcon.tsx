import type { SVGProps } from "react";
import { cn } from "../../utils/cn";
import {
  drawingAnchorProps,
  drawingToolIconSvgProps,
  drawingToolIconVariants,
} from "./drawingToolIcon";

/**
 * Flat top/bottom drawing tool: a trend line through two anchors and a flat level through the
 * third. Decorative unless it gets an `aria-label`; works as an `Icon` `icon`.
 */
export function FlatTopBottomIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...drawingToolIconSvgProps}
      aria-hidden={props["aria-label"] ? undefined : true}
      {...props}
      className={cn(drawingToolIconVariants(), className)}
    >
      <path d="M3 5h18M3 20 21 11" />
      <circle cx="12" cy="5" {...drawingAnchorProps} />
      <circle cx="5" cy="19" {...drawingAnchorProps} />
      <circle cx="19" cy="12" {...drawingAnchorProps} />
    </svg>
  );
}
