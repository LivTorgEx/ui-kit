import type { SVGProps } from "react";
import { cn } from "../../utils/cn";
import { drawingToolIconSvgProps, drawingToolIconVariants } from "./drawingToolIcon";

/**
 * Fixed range volume profile drawing tool: the volume rows between the range's two borders.
 * Decorative unless it gets an `aria-label`; works as an `Icon` `icon`.
 */
export function FixedRangeVolumeProfileIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...drawingToolIconSvgProps}
      aria-hidden={props["aria-label"] ? undefined : true}
      {...props}
      className={cn(drawingToolIconVariants(), className)}
    >
      <path d="M3 3v18M21 3v18M3 6h5M3 10h12M3 14h8M3 18h4" />
    </svg>
  );
}
