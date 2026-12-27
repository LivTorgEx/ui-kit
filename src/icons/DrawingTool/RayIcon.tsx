import type { SVGProps } from "react";
import { cn } from "../../utils/cn";
import {
  drawingAnchorProps,
  drawingToolIconSvgProps,
  drawingToolIconVariants,
} from "./drawingToolIcon";

/**
 * Ray drawing tool: a line from its first anchor through the second, open to the edge. Decorative
 * unless it gets an `aria-label`; works as an `Icon` `icon`.
 */
export function RayIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...drawingToolIconSvgProps}
      aria-hidden={props["aria-label"] ? undefined : true}
      {...props}
      className={cn(drawingToolIconVariants(), className)}
    >
      <path d="M5 19 21 3" />
      <circle cx="5" cy="19" {...drawingAnchorProps} />
      <circle cx="12" cy="12" {...drawingAnchorProps} />
    </svg>
  );
}
