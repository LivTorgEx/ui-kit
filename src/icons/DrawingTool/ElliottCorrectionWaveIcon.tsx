import type { SVGProps } from "react";
import { cn } from "../../utils/cn";
import { drawingToolIconSvgProps, drawingToolIconVariants } from "./drawingToolIcon";

/**
 * Elliott correction wave (A-B-C) drawing tool: three legs of a falling correction. Decorative
 * unless it gets an `aria-label`; works as an `Icon` `icon`.
 */
export function ElliottCorrectionWaveIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...drawingToolIconSvgProps}
      aria-hidden={props["aria-label"] ? undefined : true}
      {...props}
      className={cn(drawingToolIconVariants(), className)}
    >
      <path d="M4 5 10 16 14 10 20 20" />
    </svg>
  );
}
