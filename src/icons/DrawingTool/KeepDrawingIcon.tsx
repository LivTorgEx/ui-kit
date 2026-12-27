import type { SVGProps } from "react";
import { cn } from "../../utils/cn";
import { drawingToolIconSvgProps, drawingToolIconVariants } from "./drawingToolIcon";

/**
 * Keep drawing toggle: a pencil with a lock, for a tool that stays armed after a drawing ends.
 * Decorative unless it gets an `aria-label`; works as an `Icon` `icon`.
 */
export function KeepDrawingIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...drawingToolIconSvgProps}
      aria-hidden={props["aria-label"] ? undefined : true}
      {...props}
      className={cn(drawingToolIconVariants(), className)}
    >
      <path d="M16 3.5a2.12 2.12 0 0 1 3 3L8 17.5l-4.5 1.5 1.5-4.5zM14 5.5l3 3" />
      <rect x="14" y="16" width="8" height="6" rx="1" />
      <path d="M16 16v-2a2 2 0 0 1 4 0v2" />
    </svg>
  );
}
