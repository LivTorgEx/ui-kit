import type { SVGProps } from "react";
import { cn } from "../../utils/cn";
import { CHART_AXES_PATH, chartTypeIconSvgProps, chartTypeIconVariants } from "./chartTypeIcon";

/**
 * Heikin Ashi chart type: smoothed trend candles. Two filled rising candles with upper wicks
 * only, the second opening at the middle of the first body. Decorative unless it gets an
 * `aria-label`; works as an `Icon` `icon`.
 */
export function HeikinAshiIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...chartTypeIconSvgProps}
      aria-hidden={props["aria-label"] ? undefined : true}
      {...props}
      className={cn(chartTypeIconVariants(), className)}
    >
      <path d={CHART_AXES_PATH} />
      <path d="M9 7v4" />
      <rect width="4" height="6" x="7" y="11" rx="1" fill="currentColor" />
      <path d="M17 3v3" />
      <rect width="4" height="8" x="15" y="6" rx="1" fill="currentColor" />
    </svg>
  );
}
