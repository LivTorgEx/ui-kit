import { cva } from "class-variance-authority";

/** The chart box: the full chart fills the width; the sparkline is a fixed 64 x 32 px. */
export const pnlChartVariants = cva("", {
  variants: {
    variant: {
      full: "flex w-full min-w-0 flex-col gap-2",
      sparkline: "h-8 w-16 shrink-0",
    },
  },
  defaultVariants: { variant: "full" },
});

/** The row above the plot that holds the period selector. */
export const pnlChartPeriodRowVariants = cva("flex");

/** The series toggles under the plot. */
export const pnlChartToggleRowVariants = cva("flex flex-wrap justify-center gap-1");

/** A series toggle: swatch and label side by side. */
export const pnlChartToggleVariants = cva("gap-1.5");
