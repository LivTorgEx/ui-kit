import type { SVGProps } from "react";
import { cn } from "../../utils/cn";
import { CHART_AXES_PATH, chartTypeIconSvgProps, chartTypeIconVariants } from "./chartTypeIcon";

/**
 * Point & figure chart type: columns of X boxes for rising prices and O boxes for falling ones
 * (three X, two O one box lower, two X). Decorative unless it gets an `aria-label`; works as an
 * `Icon` `icon`.
 */
export function PointAndFigureIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...chartTypeIconSvgProps}
      aria-hidden={props["aria-label"] ? undefined : true}
      {...props}
      className={cn(chartTypeIconVariants(), className)}
    >
      <path d={CHART_AXES_PATH} />
      <path d="M6.25 3.25 8.75 5.75M8.75 3.25 6.25 5.75" />
      <path d="M6.25 9.25 8.75 11.75M8.75 9.25 6.25 11.75" />
      <path d="M6.25 15.25 8.75 17.75M8.75 15.25 6.25 17.75" />
      <circle cx="13.5" cy="10.5" r="1.5" />
      <circle cx="13.5" cy="16.5" r="1.5" />
      <path d="M18.25 3.25 20.75 5.75M20.75 3.25 18.25 5.75" />
      <path d="M18.25 9.25 20.75 11.75M20.75 9.25 18.25 11.75" />
    </svg>
  );
}
