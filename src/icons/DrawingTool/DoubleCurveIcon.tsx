import type { SVGProps } from "react";
import { cn } from "../../utils/cn";
import {
  drawingAnchorProps,
  drawingToolIconSvgProps,
  drawingToolIconVariants,
} from "./drawingToolIcon";

/**
 * Double curve drawing tool: an S-shaped curve between two anchors. Decorative unless it gets an
 * `aria-label`; works as an `Icon` `icon`.
 */
export function DoubleCurveIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...drawingToolIconSvgProps}
      aria-hidden={props["aria-label"] ? undefined : true}
      {...props}
      className={cn(drawingToolIconVariants(), className)}
    >
      <path d="M4 19C4 9 20 15 20 5" />
      <circle cx="4" cy="19" {...drawingAnchorProps} />
      <circle cx="20" cy="5" {...drawingAnchorProps} />
    </svg>
  );
}
