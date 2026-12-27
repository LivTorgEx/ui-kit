import type { SVGProps } from "react";
import { cn } from "../../utils/cn";
import { drawingToolIconSvgProps, drawingToolIconVariants } from "./drawingToolIcon";

/**
 * ABCD pattern drawing tool: the four-point swing with its AC and BD legs. Decorative unless it
 * gets an `aria-label`; works as an `Icon` `icon`.
 */
export function AbcdPatternIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...drawingToolIconSvgProps}
      aria-hidden={props["aria-label"] ? undefined : true}
      {...props}
      className={cn(drawingToolIconVariants(), className)}
    >
      <path d="M4 19 9 6 14 14 20 4M4 19 14 14M9 6 20 4" />
    </svg>
  );
}
