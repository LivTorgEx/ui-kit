import type { SVGProps } from "react";
import { cn } from "../../utils/cn";
import {
  drawingAnchorProps,
  drawingToolIconSvgProps,
  drawingToolIconVariants,
} from "./drawingToolIcon";

/**
 * Gann box drawing tool: a box between two anchors with its uneven level grid. Decorative unless it
 * gets an `aria-label`; works as an `Icon` `icon`.
 */
export function GannBoxIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...drawingToolIconSvgProps}
      aria-hidden={props["aria-label"] ? undefined : true}
      {...props}
      className={cn(drawingToolIconVariants(), className)}
    >
      <rect x="3" y="3" width="18" height="18" />
      <path d="M9.9 3v18M14.1 3v18M3 9.9h18M3 14.1h18" />
      <circle cx="3" cy="21" {...drawingAnchorProps} />
      <circle cx="21" cy="3" {...drawingAnchorProps} />
    </svg>
  );
}
