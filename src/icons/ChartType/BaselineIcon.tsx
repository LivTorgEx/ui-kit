import type { SVGProps } from "react";
import { cn } from "../../utils/cn";
import { CHART_AXES_PATH, chartTypeIconSvgProps, chartTypeIconVariants } from "./chartTypeIcon";

/**
 * Baseline chart type: a price line that crosses a dotted base level, above it and below it.
 * Decorative unless it gets an `aria-label`; works as an `Icon` `icon`.
 */
export function BaselineIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...chartTypeIconSvgProps}
      aria-hidden={props["aria-label"] ? undefined : true}
      {...props}
      className={cn(chartTypeIconVariants(), className)}
    >
      <path d={CHART_AXES_PATH} />
      <path d="M6 12h14" strokeDasharray="0 3.5" />
      <path d="m6 15 4-7 4 8 5-8" />
    </svg>
  );
}
