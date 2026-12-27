import type { SVGProps } from "react";
import { cn } from "../../utils/cn";
import { drawingToolIconSvgProps, drawingToolIconVariants } from "./drawingToolIcon";

/**
 * Position forecast drawing tool: a candle and the forecast arrow to its target. Decorative unless
 * it gets an `aria-label`; works as an `Icon` `icon`.
 */
export function PositionForecastIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...drawingToolIconSvgProps}
      aria-hidden={props["aria-label"] ? undefined : true}
      {...props}
      className={cn(drawingToolIconVariants(), className)}
    >
      <rect x="3" y="10" width="4" height="6" rx="1" />
      <path d="M5 7v3M5 16v3M10 14 20 4M14 4h6v6" />
    </svg>
  );
}
