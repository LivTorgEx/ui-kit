import type { SVGProps } from "react";
import { cn } from "../../utils/cn";
import {
  drawingAnchorProps,
  drawingToolIconSvgProps,
  drawingToolIconVariants,
} from "./drawingToolIcon";

/**
 * Gann square fixed drawing tool: a fixed square with its centre lines, one angle and one arc.
 * Decorative unless it gets an `aria-label`; works as an `Icon` `icon`.
 */
export function GannSquareFixedIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...drawingToolIconSvgProps}
      aria-hidden={props["aria-label"] ? undefined : true}
      {...props}
      className={cn(drawingToolIconVariants(), className)}
    >
      <rect x="3" y="3" width="18" height="18" />
      <path d="M12 3v18M3 12h18M3 21 21 3M12 21A9 9 0 0 0 3 12" />
      <circle cx="3" cy="21" {...drawingAnchorProps} />
    </svg>
  );
}
