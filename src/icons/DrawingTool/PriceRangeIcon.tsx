import type { SVGProps } from "react";
import { cn } from "../../utils/cn";
import { drawingToolIconSvgProps, drawingToolIconVariants } from "./drawingToolIcon";

/**
 * Price range drawing tool: the price distance between two levels. Decorative unless it gets an
 * `aria-label`; works as an `Icon` `icon`.
 */
export function PriceRangeIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...drawingToolIconSvgProps}
      aria-hidden={props["aria-label"] ? undefined : true}
      {...props}
      className={cn(drawingToolIconVariants(), className)}
    >
      <path d="M5 4h14M5 20h14M12 19V7M9 10l3-3 3 3" />
    </svg>
  );
}
