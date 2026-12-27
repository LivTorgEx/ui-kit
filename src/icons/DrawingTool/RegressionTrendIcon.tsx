import type { SVGProps } from "react";
import { cn } from "../../utils/cn";
import {
  drawingAnchorProps,
  drawingToolIconSvgProps,
  drawingToolIconVariants,
} from "./drawingToolIcon";

/**
 * Regression trend drawing tool: the regression line between two anchors with its upper and lower
 * deviation lines. Decorative unless it gets an `aria-label`; works as an `Icon` `icon`.
 */
export function RegressionTrendIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...drawingToolIconSvgProps}
      aria-hidden={props["aria-label"] ? undefined : true}
      {...props}
      className={cn(drawingToolIconVariants(), className)}
    >
      <path d="M3 10 17 3M3 16 21 7M7 20 21 13" />
      <circle cx="5" cy="15" {...drawingAnchorProps} />
      <circle cx="19" cy="8" {...drawingAnchorProps} />
    </svg>
  );
}
