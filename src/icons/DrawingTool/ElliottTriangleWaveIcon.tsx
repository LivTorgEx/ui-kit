import type { SVGProps } from "react";
import { cn } from "../../utils/cn";
import { drawingToolIconSvgProps, drawingToolIconVariants } from "./drawingToolIcon";

/**
 * Elliott triangle wave (A-B-C-D-E) drawing tool: five legs that narrow. Decorative unless it gets
 * an `aria-label`; works as an `Icon` `icon`.
 */
export function ElliottTriangleWaveIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...drawingToolIconSvgProps}
      aria-hidden={props["aria-label"] ? undefined : true}
      {...props}
      className={cn(drawingToolIconVariants(), className)}
    >
      <path d="M3 4 7 19 11 7 14 16 17 10 20 13" />
    </svg>
  );
}
