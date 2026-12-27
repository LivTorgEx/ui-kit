import type { SVGProps } from "react";
import { cn } from "../../utils/cn";
import {
  drawingAnchorProps,
  drawingToolIconSvgProps,
  drawingToolIconVariants,
} from "./drawingToolIcon";

/**
 * Schiff pitchfork drawing tool: the pitchfork with its handle origin moved from the first anchor
 * in price. Decorative unless it gets an `aria-label`; works as an `Icon` `icon`.
 */
export function SchiffPitchforkIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...drawingToolIconSvgProps}
      aria-hidden={props["aria-label"] ? undefined : true}
      {...props}
      className={cn(drawingToolIconVariants(), className)}
    >
      <path d="M9 20v-5M9 15 19 5M13 7l4 4M13 7l4-4M17 11l4-4" />
      <circle cx="9" cy="20" {...drawingAnchorProps} />
    </svg>
  );
}
