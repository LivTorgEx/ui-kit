import type { SVGProps } from "react";
import { cn } from "../../utils/cn";
import { drawingToolIconSvgProps, drawingToolIconVariants } from "./drawingToolIcon";

/**
 * Short position drawing tool: the stop zone above the entry line and the profit zone below it.
 * Decorative unless it gets an `aria-label`; works as an `Icon` `icon`.
 */
export function ShortPositionIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...drawingToolIconSvgProps}
      aria-hidden={props["aria-label"] ? undefined : true}
      {...props}
      className={cn(drawingToolIconVariants(), className)}
    >
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <path d="M3 9h18M12 12v6M9 15l3 3 3-3" />
    </svg>
  );
}
