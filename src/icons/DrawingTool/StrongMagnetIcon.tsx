import type { SVGProps } from "react";
import { cn } from "../../utils/cn";
import { drawingToolIconSvgProps, drawingToolIconVariants } from "./drawingToolIcon";

/**
 * Strong magnet: the weak magnet's horseshoe with filled poles. Decorative unless it gets an
 * `aria-label`; works as an `Icon` `icon`.
 */
export function StrongMagnetIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...drawingToolIconSvgProps}
      aria-hidden={props["aria-label"] ? undefined : true}
      {...props}
      className={cn(drawingToolIconVariants(), className)}
    >
      <path d="M6 5h4v8a2 2 0 0 0 4 0V5h4v8a6 6 0 0 1-12 0z" />
      <path d="M6 5h4v4H6zM14 5h4v4h-4z" fill="currentColor" />
    </svg>
  );
}
