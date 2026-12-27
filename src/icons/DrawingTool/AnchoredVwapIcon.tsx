import type { SVGProps } from "react";
import { cn } from "../../utils/cn";
import {
  drawingAnchorProps,
  drawingToolIconSvgProps,
  drawingToolIconVariants,
} from "./drawingToolIcon";

/**
 * Anchored VWAP drawing tool: the anchor bar and the VWAP line that starts there. Decorative unless
 * it gets an `aria-label`; works as an `Icon` `icon`.
 */
export function AnchoredVwapIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...drawingToolIconSvgProps}
      aria-hidden={props["aria-label"] ? undefined : true}
      {...props}
      className={cn(drawingToolIconVariants(), className)}
    >
      <path d="M4 3v18M4 17c6 0 9-8 17-10" />
      <circle cx="4" cy="17" {...drawingAnchorProps} />
    </svg>
  );
}
