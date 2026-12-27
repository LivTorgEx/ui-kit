import type { SVGProps } from "react";
import { cn } from "../../utils/cn";
import { CHART_AXES_PATH, chartTypeIconSvgProps, chartTypeIconVariants } from "./chartTypeIcon";

/**
 * Columns chart type: one solid column per bar, standing on a common base and rising to the
 * bar's price (short, tall, short). Decorative unless it gets an `aria-label`; works as an
 * `Icon` `icon`.
 */
export function ColumnsIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...chartTypeIconSvgProps}
      aria-hidden={props["aria-label"] ? undefined : true}
      {...props}
      className={cn(chartTypeIconVariants(), className)}
    >
      <path d={CHART_AXES_PATH} />
      <rect width="2" height="5" x="7" y="12" rx="1" fill="currentColor" />
      <rect width="2" height="12" x="12.5" y="5" rx="1" fill="currentColor" />
      <rect width="2" height="3" x="18" y="14" rx="1" fill="currentColor" />
    </svg>
  );
}
