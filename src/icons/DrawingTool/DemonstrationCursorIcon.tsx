import type { SVGProps } from "react";
import { cn } from "../../utils/cn";
import { drawingToolIconSvgProps, drawingToolIconVariants } from "./drawingToolIcon";

/**
 * Demonstration cursor: a pointer arrow inside the ring it draws around the pointer. Decorative
 * unless it gets an `aria-label`; works as an `Icon` `icon`.
 */
export function DemonstrationCursorIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...drawingToolIconSvgProps}
      aria-hidden={props["aria-label"] ? undefined : true}
      {...props}
      className={cn(drawingToolIconVariants(), className)}
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M8.5 8.5 16 11.5l-3.5 1-1 3.5z" />
    </svg>
  );
}
