import type { SVGProps } from "react";
import { cn } from "../../utils/cn";
import {
  drawingAnchorProps,
  drawingToolIconSvgProps,
  drawingToolIconVariants,
} from "./drawingToolIcon";

/**
 * Anchored volume profile drawing tool: the volume rows from the anchor bar onwards. Decorative
 * unless it gets an `aria-label`; works as an `Icon` `icon`.
 */
export function AnchoredVolumeProfileIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...drawingToolIconSvgProps}
      aria-hidden={props["aria-label"] ? undefined : true}
      {...props}
      className={cn(drawingToolIconVariants(), className)}
    >
      <path d="M4 3v17M8 6h4M8 10h12M8 14h8M8 18h4" />
      <circle cx="4" cy="20" {...drawingAnchorProps} />
    </svg>
  );
}
