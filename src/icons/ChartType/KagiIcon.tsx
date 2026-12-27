import type { SVGProps } from "react";
import { cn } from "../../utils/cn";
import { CHART_AXES_PATH, chartTypeIconSvgProps, chartTypeIconVariants } from "./chartTypeIcon";

/**
 * Kagi chart type: one continuous line of vertical moves joined by short horizontal shoulders
 * and waists where the direction reverses. Decorative unless it gets an `aria-label`; works as
 * an `Icon` `icon`.
 */
export function KagiIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...chartTypeIconSvgProps}
      aria-hidden={props["aria-label"] ? undefined : true}
      {...props}
      className={cn(chartTypeIconVariants(), className)}
    >
      <path d={CHART_AXES_PATH} />
      <path d="M6 13v5h3V5h4v9h3V8h4v7" />
    </svg>
  );
}
