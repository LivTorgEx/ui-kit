import type { SVGProps } from "react";
import { cn } from "../../utils/cn";
import { CHART_AXES_PATH, chartTypeIconSvgProps, chartTypeIconVariants } from "./chartTypeIcon";

/**
 * Time price opportunity (TPO) chart type: a profile of blocks, one block per time period that
 * traded at a price row (rows of one, three and two blocks). Decorative unless it gets an
 * `aria-label`; works as an `Icon` `icon`.
 */
export function TimePriceOpportunityIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...chartTypeIconSvgProps}
      aria-hidden={props["aria-label"] ? undefined : true}
      {...props}
      className={cn(chartTypeIconVariants(), className)}
    >
      <path d={CHART_AXES_PATH} />
      <rect width="4" height="4" x="7" y="5" />
      <rect width="4" height="4" x="7" y="9" />
      <rect width="4" height="4" x="11" y="9" />
      <rect width="4" height="4" x="15" y="9" />
      <rect width="4" height="4" x="7" y="13" />
      <rect width="4" height="4" x="11" y="13" />
    </svg>
  );
}
