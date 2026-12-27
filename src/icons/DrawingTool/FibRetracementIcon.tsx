import type { SVGProps } from "react";
import { cn } from "../../utils/cn";
import {
  drawingAnchorProps,
  drawingToolIconSvgProps,
  drawingToolIconVariants,
} from "./drawingToolIcon";

/**
 * Fib retracement drawing tool: five levels with the anchors on the outer levels (the chart's
 * former Fibonacci glyph). Decorative unless it gets an `aria-label`; works as an `Icon` `icon`.
 */
export function FibRetracementIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...drawingToolIconSvgProps}
      aria-hidden={props["aria-label"] ? undefined : true}
      {...props}
      className={cn(drawingToolIconVariants(), className)}
    >
      <path d="M3 4h18M3 8h18M3 12h18M3 16h18M3 20h18" />
      <circle cx="12" cy="4" {...drawingAnchorProps} />
      <circle cx="12" cy="20" {...drawingAnchorProps} />
    </svg>
  );
}
