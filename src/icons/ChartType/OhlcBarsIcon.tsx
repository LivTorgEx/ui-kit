import type { SVGProps } from "react";
import { cn } from "../../utils/cn";
import { CHART_AXES_PATH, chartTypeIconSvgProps, chartTypeIconVariants } from "./chartTypeIcon";

/**
 * OHLC bars chart type: two bars, each a high-low line with the open tick on the left and the
 * close tick on the right (one rising, one falling). Decorative unless it gets an `aria-label`;
 * works as an `Icon` `icon`.
 */
export function OhlcBarsIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...chartTypeIconSvgProps}
      aria-hidden={props["aria-label"] ? undefined : true}
      {...props}
      className={cn(chartTypeIconVariants(), className)}
    >
      <path d={CHART_AXES_PATH} />
      <path d="M10 7v10" />
      <path d="M7 14h3" />
      <path d="M10 10h3" />
      <path d="M17 4v11" />
      <path d="M14 7h3" />
      <path d="M17 13h3" />
    </svg>
  );
}
