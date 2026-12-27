import type { SVGProps } from "react";
import { cn } from "../../utils/cn";
import { CHART_AXES_PATH, chartTypeIconSvgProps, chartTypeIconVariants } from "./chartTypeIcon";

/**
 * High-low chart type: one outlined box per bar from its low to its high, with no open, close
 * or wicks (a tall box and a shorter one). Decorative unless it gets an `aria-label`; works as
 * an `Icon` `icon`.
 */
export function HighLowIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...chartTypeIconSvgProps}
      aria-hidden={props["aria-label"] ? undefined : true}
      {...props}
      className={cn(chartTypeIconVariants(), className)}
    >
      <path d={CHART_AXES_PATH} />
      <rect width="4" height="13" x="7" y="4" rx="1" />
      <rect width="4" height="7" x="15" y="7" rx="1" />
    </svg>
  );
}
