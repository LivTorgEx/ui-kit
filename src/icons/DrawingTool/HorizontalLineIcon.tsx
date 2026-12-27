import type { SVGProps } from "react";
import { cn } from "../../utils/cn";
import {
  drawingAnchorProps,
  drawingToolIconSvgProps,
  drawingToolIconVariants,
} from "./drawingToolIcon";

/**
 * Horizontal line drawing tool: a full-width line at its anchor's price (the chart's former
 * horizontal-line glyph). Decorative unless it gets an `aria-label`; works as an `Icon` `icon`.
 */
export function HorizontalLineIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...drawingToolIconSvgProps}
      aria-hidden={props["aria-label"] ? undefined : true}
      {...props}
      className={cn(drawingToolIconVariants(), className)}
    >
      <path d="M3 12h18" />
      <circle cx="12" cy="12" {...drawingAnchorProps} />
    </svg>
  );
}
