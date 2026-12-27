import type { SVGProps } from "react";
import { cn } from "../../utils/cn";
import { drawingToolIconSvgProps, drawingToolIconVariants } from "./drawingToolIcon";

/**
 * Bars pattern drawing tool: a copied run of bars inside its selection corners. Decorative unless
 * it gets an `aria-label`; works as an `Icon` `icon`.
 */
export function BarsPatternIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...drawingToolIconSvgProps}
      aria-hidden={props["aria-label"] ? undefined : true}
      {...props}
      className={cn(drawingToolIconVariants(), className)}
    >
      <path d="M3 7V3h4M17 3h4v4M21 17v4h-4M7 21H3v-4M8 8v9M6 10h2M8 14h2M12 6v9M10 12h2M12 8h2M16 9v9M14 11h2M16 16h2" />
    </svg>
  );
}
