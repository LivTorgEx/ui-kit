import type { SVGProps } from "react";
import { cn } from "../../utils/cn";
import {
  drawingAnchorProps,
  drawingToolIconSvgProps,
  drawingToolIconVariants,
} from "./drawingToolIcon";

/**
 * Trend angle drawing tool: a segment, its horizontal reference and the angle arc between them.
 * Decorative unless it gets an `aria-label`; works as an `Icon` `icon`.
 */
export function TrendAngleIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...drawingToolIconSvgProps}
      aria-hidden={props["aria-label"] ? undefined : true}
      {...props}
      className={cn(drawingToolIconVariants(), className)}
    >
      <path d="M5 19 18 6M5 19h16M12 19a7 7 0 0 0-2.05-4.95" />
      <circle cx="5" cy="19" {...drawingAnchorProps} />
      <circle cx="16" cy="8" {...drawingAnchorProps} />
    </svg>
  );
}
