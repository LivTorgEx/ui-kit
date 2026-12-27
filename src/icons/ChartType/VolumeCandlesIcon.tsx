import type { SVGProps } from "react";
import { cn } from "../../utils/cn";
import { CHART_AXES_PATH, chartTypeIconSvgProps, chartTypeIconVariants } from "./chartTypeIcon";

/**
 * Volume candles chart type: candles whose body width follows the bar's volume. A narrow candle
 * next to a wide one, both with wicks. Decorative unless it gets an `aria-label`; works as an
 * `Icon` `icon`.
 */
export function VolumeCandlesIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...chartTypeIconSvgProps}
      aria-hidden={props["aria-label"] ? undefined : true}
      {...props}
      className={cn(chartTypeIconVariants(), className)}
    >
      <path d={CHART_AXES_PATH} />
      <path d="M8 5v3" />
      <rect width="2" height="7" x="7" y="8" rx="1" />
      <path d="M8 15v2" />
      <path d="M16 3v3" />
      <rect width="6" height="9" x="13" y="6" rx="1" />
      <path d="M16 15v3" />
    </svg>
  );
}
