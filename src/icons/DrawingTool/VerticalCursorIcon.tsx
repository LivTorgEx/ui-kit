import type { SVGProps } from "react";
import { cn } from "../../utils/cn";
import { drawingToolIconSvgProps, drawingToolIconVariants } from "./drawingToolIcon";

/**
 * Vertical cursor: only the vertical crosshair line, with a gap at the pointer. Decorative unless
 * it gets an `aria-label`; works as an `Icon` `icon`.
 */
export function VerticalCursorIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...drawingToolIconSvgProps}
      aria-hidden={props["aria-label"] ? undefined : true}
      {...props}
      className={cn(drawingToolIconVariants(), className)}
    >
      <path d="M12 3v6M12 15v6" />
    </svg>
  );
}
