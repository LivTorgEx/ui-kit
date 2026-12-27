import type { SVGProps } from "react";
import { cn } from "../../utils/cn";
import { CHART_AXES_PATH, chartTypeIconSvgProps, chartTypeIconVariants } from "./chartTypeIcon";

/**
 * Line break chart type: side-by-side boxes of different heights, each new box starting at
 * the previous one's top or bottom (two rising boxes, then a falling one that breaks below
 * both). Decorative unless it gets an `aria-label`; works as an `Icon` `icon`.
 */
export function LineBreakIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...chartTypeIconSvgProps}
      aria-hidden={props["aria-label"] ? undefined : true}
      {...props}
      className={cn(chartTypeIconVariants(), className)}
    >
      <path d={CHART_AXES_PATH} />
      <rect width="4" height="5" x="6" y="10" />
      <rect width="4" height="6" x="10" y="4" />
      <rect width="4" height="7" x="14" y="10" />
    </svg>
  );
}
