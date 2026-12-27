import type { SVGProps } from "react";
import { cn } from "../../utils/cn";
import {
  drawingAnchorProps,
  drawingToolIconSvgProps,
  drawingToolIconVariants,
} from "./drawingToolIcon";

/**
 * Horizontal ray drawing tool: a line from its anchor to the right edge, with the arrowhead of the
 * chart's former horizontal-ray glyph. Decorative unless it gets an `aria-label`; works as an
 * `Icon` `icon`.
 */
export function HorizontalRayIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...drawingToolIconSvgProps}
      aria-hidden={props["aria-label"] ? undefined : true}
      {...props}
      className={cn(drawingToolIconVariants(), className)}
    >
      <path d="M5 12h15M17 9l3 3-3 3" />
      <circle cx="5" cy="12" {...drawingAnchorProps} />
    </svg>
  );
}
