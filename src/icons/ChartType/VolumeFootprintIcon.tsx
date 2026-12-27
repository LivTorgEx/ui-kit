import type { SVGProps } from "react";
import { cn } from "../../utils/cn";
import { CHART_AXES_PATH, chartTypeIconSvgProps, chartTypeIconVariants } from "./chartTypeIcon";

/**
 * Volume footprint chart type: a candle with its volume rows at each price level beside it.
 * Decorative unless it gets an `aria-label`; works as an `Icon` `icon`.
 */
export function VolumeFootprintIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...chartTypeIconSvgProps}
      aria-hidden={props["aria-label"] ? undefined : true}
      {...props}
      className={cn(chartTypeIconVariants(), className)}
    >
      <path d={CHART_AXES_PATH} />
      <path d="M8 3v3" />
      <rect width="4" height="10" x="6" y="6" rx="1" />
      <path d="M8 16v2" />
      <path d="M14 7h6" />
      <path d="M14 11h6" />
      <path d="M14 15h6" />
    </svg>
  );
}
