import type { SVGProps } from "react";
import { cn } from "../../utils/cn";
import { drawingToolIconSvgProps, drawingToolIconVariants } from "./drawingToolIcon";

/**
 * Elliott triple combo wave (W-X-Y-X-Z) drawing tool: five sideways legs. Decorative unless it gets
 * an `aria-label`; works as an `Icon` `icon`.
 */
export function ElliottTripleComboWaveIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...drawingToolIconSvgProps}
      aria-hidden={props["aria-label"] ? undefined : true}
      {...props}
      className={cn(drawingToolIconVariants(), className)}
    >
      <path d="M3 15 6.6 8 10.2 15 13.8 8 17.4 15 21 8" />
    </svg>
  );
}
