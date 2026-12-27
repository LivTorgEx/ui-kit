import type { SVGProps } from "react";
import { cn } from "../../utils/cn";
import {
  drawingAnchorProps,
  drawingToolIconSvgProps,
  drawingToolIconVariants,
} from "./drawingToolIcon";

/**
 * Inside pitchfork drawing tool: the pitchfork with a horizontal step from the first anchor to its
 * handle. Decorative unless it gets an `aria-label`; works as an `Icon` `icon`.
 */
export function InsidePitchforkIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...drawingToolIconSvgProps}
      aria-hidden={props["aria-label"] ? undefined : true}
      {...props}
      className={cn(drawingToolIconVariants(), className)}
    >
      <path d="M6 13h5M11 13 19 5M13 7l4 4M13 7l4-4M17 11l4-4" />
      <circle cx="6" cy="13" {...drawingAnchorProps} />
    </svg>
  );
}
