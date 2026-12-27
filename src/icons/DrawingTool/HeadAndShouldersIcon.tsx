import type { SVGProps } from "react";
import { cn } from "../../utils/cn";
import { drawingToolIconSvgProps, drawingToolIconVariants } from "./drawingToolIcon";

/**
 * Head and shoulders drawing tool: three peaks, the middle one highest, over the neckline.
 * Decorative unless it gets an `aria-label`; works as an `Icon` `icon`.
 */
export function HeadAndShouldersIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...drawingToolIconSvgProps}
      aria-hidden={props["aria-label"] ? undefined : true}
      {...props}
      className={cn(drawingToolIconVariants(), className)}
    >
      <path d="M2 18 6 10 9 15 12 4 15 15 18 10 22 18M4 15h16" />
    </svg>
  );
}
