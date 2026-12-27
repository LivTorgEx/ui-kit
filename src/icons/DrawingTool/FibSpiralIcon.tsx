import type { SVGProps } from "react";
import { cn } from "../../utils/cn";
import { drawingToolIconSvgProps, drawingToolIconVariants } from "./drawingToolIcon";

/**
 * Fib spiral drawing tool: a golden spiral of quarter arcs with Fibonacci radii. Decorative unless
 * it gets an `aria-label`; works as an `Icon` `icon`.
 */
export function FibSpiralIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...drawingToolIconSvgProps}
      aria-hidden={props["aria-label"] ? undefined : true}
      {...props}
      className={cn(drawingToolIconVariants(), className)}
    >
      <path d="M8.88 13.25a1.25 1.25 0 0 1 1.25 1.25 2.5 2.5 0 0 1-2.5 2.5 3.75 3.75 0 0 1-3.75-3.75 6.25 6.25 0 0 1 6.25-6.25 10 10 0 0 1 10 10" />
    </svg>
  );
}
