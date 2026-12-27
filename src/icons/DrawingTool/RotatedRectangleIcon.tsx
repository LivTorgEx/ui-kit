import type { SVGProps } from "react";
import { cn } from "../../utils/cn";
import {
  drawingAnchorProps,
  drawingToolIconSvgProps,
  drawingToolIconVariants,
} from "./drawingToolIcon";

/**
 * Rotated rectangle drawing tool: a rectangle at an angle, with the anchors of its centre line.
 * Decorative unless it gets an `aria-label`; works as an `Icon` `icon`.
 */
export function RotatedRectangleIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...drawingToolIconSvgProps}
      aria-hidden={props["aria-label"] ? undefined : true}
      {...props}
      className={cn(drawingToolIconVariants(), className)}
    >
      <path d="M4.75 11.25 14.75 5.25 19.25 12.75 9.25 18.75z" />
      <circle cx="7" cy="15" {...drawingAnchorProps} />
      <circle cx="17" cy="9" {...drawingAnchorProps} />
    </svg>
  );
}
