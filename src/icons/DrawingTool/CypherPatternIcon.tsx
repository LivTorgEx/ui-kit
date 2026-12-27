import type { SVGProps } from "react";
import { cn } from "../../utils/cn";
import { drawingToolIconSvgProps, drawingToolIconVariants } from "./drawingToolIcon";

/**
 * Cypher pattern drawing tool: the five-point swing with its XC leg. Decorative unless it gets an
 * `aria-label`; works as an `Icon` `icon`.
 */
export function CypherPatternIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...drawingToolIconSvgProps}
      aria-hidden={props["aria-label"] ? undefined : true}
      {...props}
      className={cn(drawingToolIconVariants(), className)}
    >
      <path d="M3 19 7 6 11 13 16 4 21 18M3 19 16 4" />
    </svg>
  );
}
