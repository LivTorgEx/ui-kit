import type { SVGProps } from "react";
import { cn } from "../../utils/cn";
import { drawingToolIconSvgProps, drawingToolIconVariants } from "./drawingToolIcon";

/**
 * Fib time zone drawing tool: vertical lines at widening time intervals. Decorative unless it gets
 * an `aria-label`; works as an `Icon` `icon`.
 */
export function FibTimeZoneIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...drawingToolIconSvgProps}
      aria-hidden={props["aria-label"] ? undefined : true}
      {...props}
      className={cn(drawingToolIconVariants(), className)}
    >
      <path d="M3 3v18M6 3v18M10 3v18M15 3v18M21 3v18" />
    </svg>
  );
}
