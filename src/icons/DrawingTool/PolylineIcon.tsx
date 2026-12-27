import type { SVGProps } from "react";
import { cn } from "../../utils/cn";
import {
  drawingAnchorProps,
  drawingToolIconSvgProps,
  drawingToolIconVariants,
} from "./drawingToolIcon";

/**
 * Polyline drawing tool: a closed shape through its anchors. Decorative unless it gets an
 * `aria-label`; works as an `Icon` `icon`.
 */
export function PolylineIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...drawingToolIconSvgProps}
      aria-hidden={props["aria-label"] ? undefined : true}
      {...props}
      className={cn(drawingToolIconVariants(), className)}
    >
      <path d="M4 9 11 3 20 8 17 20 6 17z" />
      <circle cx="4" cy="9" {...drawingAnchorProps} />
      <circle cx="11" cy="3" {...drawingAnchorProps} />
      <circle cx="20" cy="8" {...drawingAnchorProps} />
      <circle cx="17" cy="20" {...drawingAnchorProps} />
      <circle cx="6" cy="17" {...drawingAnchorProps} />
    </svg>
  );
}
