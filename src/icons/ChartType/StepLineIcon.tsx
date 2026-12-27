import type { SVGProps } from "react";
import { cn } from "../../utils/cn";
import { CHART_AXES_PATH, chartTypeIconSvgProps, chartTypeIconVariants } from "./chartTypeIcon";

/**
 * Step line chart type: the price holds level until the next bar, then moves straight up or
 * down. Decorative unless it gets an `aria-label`; works as an `Icon` `icon`.
 */
export function StepLineIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...chartTypeIconSvgProps}
      aria-hidden={props["aria-label"] ? undefined : true}
      {...props}
      className={cn(chartTypeIconVariants(), className)}
    >
      <path d={CHART_AXES_PATH} />
      <path d="M6 17h3V9h4v5h4V5h3" />
    </svg>
  );
}
