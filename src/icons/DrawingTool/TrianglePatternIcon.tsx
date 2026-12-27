import type { SVGProps } from "react";
import { cn } from "../../utils/cn";
import { drawingToolIconSvgProps, drawingToolIconVariants } from "./drawingToolIcon";

/**
 * Triangle pattern drawing tool: a swing that narrows between two converging lines. Decorative
 * unless it gets an `aria-label`; works as an `Icon` `icon`.
 */
export function TrianglePatternIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...drawingToolIconSvgProps}
      aria-hidden={props["aria-label"] ? undefined : true}
      {...props}
      className={cn(drawingToolIconVariants(), className)}
    >
      <path d="M3 5 21 11M3 19 21 13M3 5 7 17.67 11 7.67 15 15 19 10.33" />
    </svg>
  );
}
