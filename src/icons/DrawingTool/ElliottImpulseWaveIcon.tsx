import type { SVGProps } from "react";
import { cn } from "../../utils/cn";
import { drawingToolIconSvgProps, drawingToolIconVariants } from "./drawingToolIcon";

/**
 * Elliott impulse wave (1-2-3-4-5) drawing tool: five legs of a rising trend. Decorative unless it
 * gets an `aria-label`; works as an `Icon` `icon`.
 */
export function ElliottImpulseWaveIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...drawingToolIconSvgProps}
      aria-hidden={props["aria-label"] ? undefined : true}
      {...props}
      className={cn(drawingToolIconVariants(), className)}
    >
      <path d="M3 20 6 14 9 17 15 6 17 10 21 3" />
    </svg>
  );
}
