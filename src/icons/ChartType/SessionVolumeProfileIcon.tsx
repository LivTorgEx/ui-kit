import type { SVGProps } from "react";
import { cn } from "../../utils/cn";
import { CHART_AXES_PATH, chartTypeIconSvgProps, chartTypeIconVariants } from "./chartTypeIcon";

/**
 * Session volume profile chart type: a volume profile of stacked price rows that grow from one
 * edge, the longest row at the price with the most volume. Decorative unless it gets an
 * `aria-label`; works as an `Icon` `icon`.
 */
export function SessionVolumeProfileIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...chartTypeIconSvgProps}
      aria-hidden={props["aria-label"] ? undefined : true}
      {...props}
      className={cn(chartTypeIconVariants(), className)}
    >
      <path d={CHART_AXES_PATH} />
      <rect width="8" height="4" x="7" y="5" />
      <rect width="13" height="4" x="7" y="9" />
      <rect width="5" height="4" x="7" y="13" />
    </svg>
  );
}
