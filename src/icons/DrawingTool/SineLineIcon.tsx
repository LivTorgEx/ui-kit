import type { SVGProps } from "react";
import { cn } from "../../utils/cn";
import {
  drawingAnchorProps,
  drawingToolIconSvgProps,
  drawingToolIconVariants,
} from "./drawingToolIcon";

/**
 * Sine line drawing tool: a sine wave through a peak and the following trough. Decorative unless it
 * gets an `aria-label`; works as an `Icon` `icon`.
 */
export function SineLineIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...drawingToolIconSvgProps}
      aria-hidden={props["aria-label"] ? undefined : true}
      {...props}
      className={cn(drawingToolIconVariants(), className)}
    >
      <path d="M2 12q3.33-9 6.67 0t6.67 0 6.67 0" />
      <circle cx="5.33" cy="7.5" {...drawingAnchorProps} />
      <circle cx="12" cy="16.5" {...drawingAnchorProps} />
    </svg>
  );
}
