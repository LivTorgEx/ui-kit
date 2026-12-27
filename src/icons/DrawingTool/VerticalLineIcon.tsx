import type { SVGProps } from "react";
import { cn } from "../../utils/cn";
import {
  drawingAnchorProps,
  drawingToolIconSvgProps,
  drawingToolIconVariants,
} from "./drawingToolIcon";

/**
 * Vertical line drawing tool: a full-height line at its anchor's time. Decorative unless it gets an
 * `aria-label`; works as an `Icon` `icon`.
 */
export function VerticalLineIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...drawingToolIconSvgProps}
      aria-hidden={props["aria-label"] ? undefined : true}
      {...props}
      className={cn(drawingToolIconVariants(), className)}
    >
      <path d="M12 3v18" />
      <circle cx="12" cy="12" {...drawingAnchorProps} />
    </svg>
  );
}
