import type { SVGProps } from "react";
import { cn } from "../../utils/cn";
import {
  drawingAnchorProps,
  drawingToolIconSvgProps,
  drawingToolIconVariants,
} from "./drawingToolIcon";

/**
 * Info line drawing tool: a segment between two anchors with its statistics box. Decorative unless
 * it gets an `aria-label`; works as an `Icon` `icon`.
 */
export function InfoLineIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...drawingToolIconSvgProps}
      aria-hidden={props["aria-label"] ? undefined : true}
      {...props}
      className={cn(drawingToolIconVariants(), className)}
    >
      <path d="M4 20 11 13" />
      <circle cx="4" cy="20" {...drawingAnchorProps} />
      <circle cx="11" cy="13" {...drawingAnchorProps} />
      <rect x="13" y="3" width="8" height="9" rx="1.5" />
      <path d="M16 6h2M16 9h2" />
    </svg>
  );
}
