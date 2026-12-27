import type { SVGProps } from "react";
import { cn } from "../../utils/cn";
import { drawingToolIconSvgProps, drawingToolIconVariants } from "./drawingToolIcon";

/**
 * Elliott double combo wave (W-X-Y) drawing tool: three sideways legs. Decorative unless it gets an
 * `aria-label`; works as an `Icon` `icon`.
 */
export function ElliottDoubleComboWaveIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...drawingToolIconSvgProps}
      aria-hidden={props["aria-label"] ? undefined : true}
      {...props}
      className={cn(drawingToolIconVariants(), className)}
    >
      <path d="M3 16 9 7 15 16 21 7" />
    </svg>
  );
}
