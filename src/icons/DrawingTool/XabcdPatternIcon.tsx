import type { SVGProps } from "react";
import { cn } from "../../utils/cn";
import { drawingToolIconSvgProps, drawingToolIconVariants } from "./drawingToolIcon";

/**
 * XABCD pattern drawing tool: the five-point swing with its XAB and BCD triangles. Decorative
 * unless it gets an `aria-label`; works as an `Icon` `icon`.
 */
export function XabcdPatternIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...drawingToolIconSvgProps}
      aria-hidden={props["aria-label"] ? undefined : true}
      {...props}
      className={cn(drawingToolIconVariants(), className)}
    >
      <path d="M3 19 8 5 12 13 16 8 21 20M3 19 12 13 21 20" />
    </svg>
  );
}
