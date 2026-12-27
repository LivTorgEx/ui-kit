import type { SVGProps } from "react";
import { cn } from "../../utils/cn";
import { drawingToolIconSvgProps, drawingToolIconVariants } from "./drawingToolIcon";

/**
 * Long position drawing tool: the profit zone above the entry line and the stop zone below it.
 * Decorative unless it gets an `aria-label`; works as an `Icon` `icon`.
 */
export function LongPositionIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...drawingToolIconSvgProps}
      aria-hidden={props["aria-label"] ? undefined : true}
      {...props}
      className={cn(drawingToolIconVariants(), className)}
    >
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <path d="M3 15h18M12 12V6M9 9l3-3 3 3" />
    </svg>
  );
}
