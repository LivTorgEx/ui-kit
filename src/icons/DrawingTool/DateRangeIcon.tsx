import type { SVGProps } from "react";
import { cn } from "../../utils/cn";
import { drawingToolIconSvgProps, drawingToolIconVariants } from "./drawingToolIcon";

/**
 * Date range drawing tool: the time distance between two times. Decorative unless it gets an
 * `aria-label`; works as an `Icon` `icon`.
 */
export function DateRangeIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...drawingToolIconSvgProps}
      aria-hidden={props["aria-label"] ? undefined : true}
      {...props}
      className={cn(drawingToolIconVariants(), className)}
    >
      <path d="M4 5v14M20 5v14M5 12h12M14 9l3 3-3 3" />
    </svg>
  );
}
