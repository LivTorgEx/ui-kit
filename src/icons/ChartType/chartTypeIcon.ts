import type { SVGProps } from "react";
import { cva } from "class-variance-authority";

/** 16px by default; the `Icon` size or a `className` size replaces it. */
export const chartTypeIconVariants = cva("h-4 w-4 shrink-0");

/**
 * Lucide's icon frame (24 grid, 2px round stroke in the current color), so the chart-type icons
 * sit with lucide's `ChartCandlestick`, `ChartLine` and `ChartArea` in one menu.
 */
export const chartTypeIconSvgProps = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const satisfies SVGProps<SVGSVGElement>;

/** The axes of lucide's chart icons. */
export const CHART_AXES_PATH = "M3 3v16a2 2 0 0 0 2 2h16";
