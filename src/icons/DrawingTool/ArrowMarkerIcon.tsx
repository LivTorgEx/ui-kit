import type { SVGProps } from "react";
import { cn } from "../../utils/cn";
import { drawingToolIconSvgProps, drawingToolIconVariants } from "./drawingToolIcon";

/**
 * Arrow marker drawing tool: a broad arrow from its tail to its head. Decorative unless it gets an
 * `aria-label`; works as an `Icon` `icon`.
 */
export function ArrowMarkerIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...drawingToolIconSvgProps}
      aria-hidden={props["aria-label"] ? undefined : true}
      {...props}
      className={cn(drawingToolIconVariants(), className)}
    >
      <path d="M20 4 18.59 12.49 16.46 10.36 6.41 20.41 3.59 17.59 13.64 7.54 11.51 5.41z" />
    </svg>
  );
}
