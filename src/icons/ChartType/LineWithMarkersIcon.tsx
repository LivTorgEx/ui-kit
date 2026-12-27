import type { SVGProps } from "react";
import { cn } from "../../utils/cn";
import { CHART_AXES_PATH, chartTypeIconSvgProps, chartTypeIconVariants } from "./chartTypeIcon";

/**
 * Line with markers chart type: a price line with hollow markers at its points; the line stops
 * at each marker's edge. Decorative unless it gets an `aria-label`; works as an `Icon` `icon`.
 */
export function LineWithMarkersIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...chartTypeIconSvgProps}
      aria-hidden={props["aria-label"] ? undefined : true}
      {...props}
      className={cn(chartTypeIconVariants(), className)}
    >
      <path d={CHART_AXES_PATH} />
      <path d="M6 17 9.01 11.74" />
      <circle cx="10" cy="10" r="2" />
      <path d="M11.41 11.41 13.59 13.59" />
      <circle cx="15" cy="15" r="2" />
      <path d="M15.97 13.25 20 6" />
    </svg>
  );
}
