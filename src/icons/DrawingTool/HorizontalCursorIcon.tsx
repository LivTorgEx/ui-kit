import type { SVGProps } from "react";
import { cn } from "../../utils/cn";
import { drawingToolIconSvgProps, drawingToolIconVariants } from "./drawingToolIcon";

/**
 * Horizontal cursor: only the horizontal crosshair line, with a gap at the pointer. Decorative
 * unless it gets an `aria-label`; works as an `Icon` `icon`.
 */
export function HorizontalCursorIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...drawingToolIconSvgProps}
      aria-hidden={props["aria-label"] ? undefined : true}
      {...props}
      className={cn(drawingToolIconVariants(), className)}
    >
      <path d="M3 12h6M15 12h6" />
    </svg>
  );
}
