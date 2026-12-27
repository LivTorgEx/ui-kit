import type { SVGProps } from "react";
import { cn } from "../../utils/cn";
import {
  drawingAnchorProps,
  drawingToolIconSvgProps,
  drawingToolIconVariants,
} from "./drawingToolIcon";

/**
 * Sector drawing tool: a circular sector from its centre anchor. Decorative unless it gets an
 * `aria-label`; works as an `Icon` `icon`.
 */
export function SectorIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...drawingToolIconSvgProps}
      aria-hidden={props["aria-label"] ? undefined : true}
      {...props}
      className={cn(drawingToolIconVariants(), className)}
    >
      <path d="M5 19 19.49 15.12A15 15 0 0 0 8.88 4.51z" />
      <circle cx="5" cy="19" {...drawingAnchorProps} />
    </svg>
  );
}
