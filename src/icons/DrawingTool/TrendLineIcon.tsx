import type { SVGProps } from "react";
import { cn } from "../../utils/cn";
import {
  drawingAnchorProps,
  drawingToolIconSvgProps,
  drawingToolIconVariants,
} from "./drawingToolIcon";

/**
 * Trendline drawing tool: a segment between its two anchor points. Decorative unless it gets an
 * `aria-label`; works as an `Icon` `icon`.
 */
export function TrendLineIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...drawingToolIconSvgProps}
      aria-hidden={props["aria-label"] ? undefined : true}
      {...props}
      className={cn(drawingToolIconVariants(), className)}
    >
      <path d="M5 19 19 5" />
      <circle cx="5" cy="19" {...drawingAnchorProps} />
      <circle cx="19" cy="5" {...drawingAnchorProps} />
    </svg>
  );
}
