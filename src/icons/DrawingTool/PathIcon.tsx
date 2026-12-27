import type { SVGProps } from "react";
import { cn } from "../../utils/cn";
import {
  drawingAnchorProps,
  drawingToolIconSvgProps,
  drawingToolIconVariants,
} from "./drawingToolIcon";

/**
 * Path drawing tool: an open line through its anchors, ending in an arrowhead. Decorative unless it
 * gets an `aria-label`; works as an `Icon` `icon`.
 */
export function PathIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...drawingToolIconSvgProps}
      aria-hidden={props["aria-label"] ? undefined : true}
      {...props}
      className={cn(drawingToolIconVariants(), className)}
    >
      <path d="M4 19 9 10 14 15 20 9M15 9h5v5" />
      <circle cx="4" cy="19" {...drawingAnchorProps} />
    </svg>
  );
}
