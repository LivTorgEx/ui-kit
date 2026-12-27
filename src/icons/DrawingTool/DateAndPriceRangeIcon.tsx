import type { SVGProps } from "react";
import { cn } from "../../utils/cn";
import { drawingToolIconSvgProps, drawingToolIconVariants } from "./drawingToolIcon";

/**
 * Date and price range drawing tool: a box with its price and time distances. Decorative unless it
 * gets an `aria-label`; works as an `Icon` `icon`.
 */
export function DateAndPriceRangeIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...drawingToolIconSvgProps}
      aria-hidden={props["aria-label"] ? undefined : true}
      {...props}
      className={cn(drawingToolIconVariants(), className)}
    >
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <path d="M8 16V8M5.5 10.5 8 8l2.5 2.5M8 16h8M13.5 13.5 16 16l-2.5 2.5" />
    </svg>
  );
}
