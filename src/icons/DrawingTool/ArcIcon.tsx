import type { SVGProps } from "react";
import { cn } from "../../utils/cn";
import {
  drawingAnchorProps,
  drawingToolIconSvgProps,
  drawingToolIconVariants,
} from "./drawingToolIcon";

/**
 * Arc drawing tool: an arc through its start, top and end anchors. Decorative unless it gets an
 * `aria-label`; works as an `Icon` `icon`.
 */
export function ArcIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...drawingToolIconSvgProps}
      aria-hidden={props["aria-label"] ? undefined : true}
      {...props}
      className={cn(drawingToolIconVariants(), className)}
    >
      <path d="M4 17A8 8 0 0 1 20 17" />
      <circle cx="4" cy="17" {...drawingAnchorProps} />
      <circle cx="12" cy="9" {...drawingAnchorProps} />
      <circle cx="20" cy="17" {...drawingAnchorProps} />
    </svg>
  );
}
