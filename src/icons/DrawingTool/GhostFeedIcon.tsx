import type { SVGProps } from "react";
import { cn } from "../../utils/cn";
import { drawingToolIconSvgProps, drawingToolIconVariants } from "./drawingToolIcon";

/**
 * Ghost feed drawing tool: a real candle followed by the faded candles it generates. Decorative
 * unless it gets an `aria-label`; works as an `Icon` `icon`.
 */
export function GhostFeedIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...drawingToolIconSvgProps}
      aria-hidden={props["aria-label"] ? undefined : true}
      {...props}
      className={cn(drawingToolIconVariants(), className)}
    >
      <rect x="3" y="8" width="4" height="8" rx="1" fill="currentColor" />
      <path d="M5 5v3M5 16v3" />
      <g opacity={0.5}>
        <rect x="10" y="6" width="4" height="7" rx="1" />
        <path d="M12 3v3M12 13v3" />
        <rect x="17" y="10" width="4" height="7" rx="1" />
        <path d="M19 7v3M19 17v3" />
      </g>
    </svg>
  );
}
