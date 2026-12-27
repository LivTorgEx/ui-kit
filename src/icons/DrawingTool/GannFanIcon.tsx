import type { SVGProps } from "react";
import { cn } from "../../utils/cn";
import {
  drawingAnchorProps,
  drawingToolIconSvgProps,
  drawingToolIconVariants,
} from "./drawingToolIcon";

/**
 * Gann fan drawing tool: the angle rays from one anchor. Decorative unless it gets an `aria-label`;
 * works as an `Icon` `icon`.
 */
export function GannFanIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...drawingToolIconSvgProps}
      aria-hidden={props["aria-label"] ? undefined : true}
      {...props}
      className={cn(drawingToolIconVariants(), className)}
    >
      <path d="M4 20 20 4M4 20 20 12M4 20 20 16M4 20 12 4M4 20 8 4" />
      <circle cx="4" cy="20" {...drawingAnchorProps} />
    </svg>
  );
}
