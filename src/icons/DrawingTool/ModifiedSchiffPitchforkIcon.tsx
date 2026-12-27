import type { SVGProps } from "react";
import { cn } from "../../utils/cn";
import {
  drawingAnchorProps,
  drawingToolIconSvgProps,
  drawingToolIconVariants,
} from "./drawingToolIcon";

/**
 * Modified Schiff pitchfork drawing tool: the pitchfork with its handle starting halfway between
 * the first and the second point. Decorative unless it gets an `aria-label`; works as an `Icon`
 * `icon`.
 */
export function ModifiedSchiffPitchforkIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...drawingToolIconSvgProps}
      aria-hidden={props["aria-label"] ? undefined : true}
      {...props}
      className={cn(drawingToolIconVariants(), className)}
    >
      <path d="M9 19 13 7M11 13 19 5M13 7l4 4M13 7l4-4M17 11l4-4" />
      <circle cx="9" cy="19" {...drawingAnchorProps} />
    </svg>
  );
}
