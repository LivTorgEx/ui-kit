import type { SVGProps } from "react";
import { cn } from "../../utils/cn";
import {
  drawingAnchorProps,
  drawingToolIconSvgProps,
  drawingToolIconVariants,
} from "./drawingToolIcon";

/**
 * Crossline drawing tool: a horizontal and a vertical line through one anchor. Decorative unless it
 * gets an `aria-label`; works as an `Icon` `icon`.
 */
export function CrossLineIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...drawingToolIconSvgProps}
      aria-hidden={props["aria-label"] ? undefined : true}
      {...props}
      className={cn(drawingToolIconVariants(), className)}
    >
      <path d="M3 12h18M12 3v18" />
      <circle cx="12" cy="12" {...drawingAnchorProps} />
    </svg>
  );
}
