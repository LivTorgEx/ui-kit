import type { SVGProps } from "react";
import { cn } from "../../utils/cn";
import {
  drawingAnchorProps,
  drawingToolIconSvgProps,
  drawingToolIconVariants,
} from "./drawingToolIcon";

/**
 * Forecast drawing tool (the Simulation's forecast path): the price so far, then the path through
 * the clicked anchors. Decorative unless it gets an `aria-label`; works as an `Icon` `icon`.
 */
export function ForecastIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...drawingToolIconSvgProps}
      aria-hidden={props["aria-label"] ? undefined : true}
      {...props}
      className={cn(drawingToolIconVariants(), className)}
    >
      <path d="M3 17 6 14 9 15 15 7 21 11" />
      <circle cx="9" cy="15" {...drawingAnchorProps} />
      <circle cx="15" cy="7" {...drawingAnchorProps} />
      <circle cx="21" cy="11" {...drawingAnchorProps} />
    </svg>
  );
}
