import type { SVGProps } from "react";
import { cn } from "../../utils/cn";
import { CHART_AXES_PATH, chartTypeIconSvgProps, chartTypeIconVariants } from "./chartTypeIcon";

/**
 * HLC area chart type: the high, close and low lines, with the band between high and low
 * shaded. Decorative unless it gets an `aria-label`; works as an `Icon` `icon`.
 */
export function HlcAreaIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...chartTypeIconSvgProps}
      aria-hidden={props["aria-label"] ? undefined : true}
      {...props}
      className={cn(chartTypeIconVariants(), className)}
    >
      <path d={CHART_AXES_PATH} />
      <path
        d="M6 10 10 6l4 2 5-4v8l-5 4-4-2-4 4z"
        fill="currentColor"
        fillOpacity={0.3}
        stroke="none"
      />
      <path d="M6 10 10 6l4 2 5-4" />
      <path d="m6 14 4-4 4 2 5-4" />
      <path d="m6 18 4-4 4 2 5-4" />
    </svg>
  );
}
