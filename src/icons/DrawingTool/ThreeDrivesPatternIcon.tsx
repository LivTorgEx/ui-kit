import type { SVGProps } from "react";
import { cn } from "../../utils/cn";
import { drawingToolIconSvgProps, drawingToolIconVariants } from "./drawingToolIcon";

/**
 * Three drives pattern drawing tool: three rising drives with their pullbacks. Decorative unless it
 * gets an `aria-label`; works as an `Icon` `icon`.
 */
export function ThreeDrivesPatternIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...drawingToolIconSvgProps}
      aria-hidden={props["aria-label"] ? undefined : true}
      {...props}
      className={cn(drawingToolIconVariants(), className)}
    >
      <path d="M3 20 7 13 9 16 13 9 15 12 19 4 21 7" />
    </svg>
  );
}
