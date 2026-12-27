import type { SVGProps } from "react";
import { cn } from "../../utils/cn";
import {
  drawingAnchorProps,
  drawingToolIconSvgProps,
  drawingToolIconVariants,
} from "./drawingToolIcon";

/**
 * Price note drawing tool: a label joined to the anchor whose price it shows. Decorative unless it
 * gets an `aria-label`; works as an `Icon` `icon`.
 */
export function PriceNoteIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...drawingToolIconSvgProps}
      aria-hidden={props["aria-label"] ? undefined : true}
      {...props}
      className={cn(drawingToolIconVariants(), className)}
    >
      <rect x="9" y="3" width="12" height="9" rx="2" />
      <path d="M12.5 7.5h5M5 19 10 12" />
      <circle cx="5" cy="19" {...drawingAnchorProps} />
    </svg>
  );
}
