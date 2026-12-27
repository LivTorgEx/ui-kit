import type { SVGProps } from "react";
import { cn } from "../../utils/cn";
import {
  drawingAnchorProps,
  drawingToolIconSvgProps,
  drawingToolIconVariants,
} from "./drawingToolIcon";

/**
 * Extended line drawing tool: a line through two anchors, extended to both edges. Decorative unless
 * it gets an `aria-label`; works as an `Icon` `icon`.
 */
export function ExtendedLineIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...drawingToolIconSvgProps}
      aria-hidden={props["aria-label"] ? undefined : true}
      {...props}
      className={cn(drawingToolIconVariants(), className)}
    >
      <path d="M3 21 21 3" />
      <circle cx="9" cy="15" {...drawingAnchorProps} />
      <circle cx="15" cy="9" {...drawingAnchorProps} />
    </svg>
  );
}
