import type { SVGProps } from "react";
import { cn } from "../../utils/cn";
import {
  drawingAnchorProps,
  drawingToolIconSvgProps,
  drawingToolIconVariants,
} from "./drawingToolIcon";

/**
 * Gann square drawing tool: a square between two anchors with its centre lines and both angles.
 * Decorative unless it gets an `aria-label`; works as an `Icon` `icon`.
 */
export function GannSquareIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...drawingToolIconSvgProps}
      aria-hidden={props["aria-label"] ? undefined : true}
      {...props}
      className={cn(drawingToolIconVariants(), className)}
    >
      <rect x="3" y="3" width="18" height="18" />
      <path d="M12 3v18M3 12h18M3 21 21 3M3 3l18 18" />
      <circle cx="3" cy="21" {...drawingAnchorProps} />
      <circle cx="21" cy="3" {...drawingAnchorProps} />
    </svg>
  );
}
