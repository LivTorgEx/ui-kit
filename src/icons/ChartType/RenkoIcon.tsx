import type { SVGProps } from "react";
import { cn } from "../../utils/cn";
import { CHART_AXES_PATH, chartTypeIconSvgProps, chartTypeIconVariants } from "./chartTypeIcon";

/**
 * Renko chart type: equal bricks, each one box size above the last, meeting corner to corner.
 * Decorative unless it gets an `aria-label`; works as an `Icon` `icon`.
 */
export function RenkoIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...chartTypeIconSvgProps}
      aria-hidden={props["aria-label"] ? undefined : true}
      {...props}
      className={cn(chartTypeIconVariants(), className)}
    >
      <path d={CHART_AXES_PATH} />
      <rect width="4" height="4" x="6" y="13" />
      <rect width="4" height="4" x="10" y="9" />
      <rect width="4" height="4" x="14" y="5" />
    </svg>
  );
}
