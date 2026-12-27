import type { SVGProps } from "react";
import { cn } from "../../utils/cn";
import {
  drawingAnchorProps,
  drawingToolIconSvgProps,
  drawingToolIconVariants,
} from "./drawingToolIcon";

/**
 * Time cycles drawing tool: half circles repeated at the interval between two anchors. Decorative
 * unless it gets an `aria-label`; works as an `Icon` `icon`.
 */
export function TimeCyclesIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...drawingToolIconSvgProps}
      aria-hidden={props["aria-label"] ? undefined : true}
      {...props}
      className={cn(drawingToolIconVariants(), className)}
    >
      <path d="M3 16a4.5 4.5 0 0 1 9 0 4.5 4.5 0 0 1 9 0" />
      <circle cx="3" cy="16" {...drawingAnchorProps} />
      <circle cx="12" cy="16" {...drawingAnchorProps} />
    </svg>
  );
}
