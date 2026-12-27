import type { SVGProps } from "react";
import { cn } from "../../utils/cn";
import {
  drawingAnchorProps,
  drawingToolIconSvgProps,
  drawingToolIconVariants,
} from "./drawingToolIcon";

/**
 * Pitchfan drawing tool: rays from the first anchor to the points that divide the opposite segment.
 * Decorative unless it gets an `aria-label`; works as an `Icon` `icon`.
 */
export function PitchfanIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...drawingToolIconSvgProps}
      aria-hidden={props["aria-label"] ? undefined : true}
      {...props}
      className={cn(drawingToolIconVariants(), className)}
    >
      <path d="M4 20 12 4M4 20 16 8M4 20 20 12M12 4l8 8" />
      <circle cx="4" cy="20" {...drawingAnchorProps} />
    </svg>
  );
}
