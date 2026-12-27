import { cva } from "class-variance-authority";

/** Horizontal: the label column beside the plot. Vertical: the plot alone. */
export const barChartVariants = cva("w-full min-w-0", {
  variants: {
    orientation: {
      horizontal: "flex items-start gap-2",
      vertical: "",
    },
  },
});

/** The HTML label column of a horizontal chart; wider when the rows carry a detail badge. */
export const barChartLabelColumnVariants = cva("flex shrink-0 flex-col", {
  variants: {
    withDetail: {
      true: "w-1/2 max-w-64",
      false: "w-2/5 max-w-44",
    },
  },
  defaultVariants: { withDetail: false },
});

/** The plot column of a horizontal chart. */
export const barChartPlotVariants = cva("min-w-0 flex-1");

/** One 32 px label row, aligned with its bar band. Selectable rows are kit buttons. */
export const barChartRowVariants = cva("h-8 min-w-0", {
  variants: {
    selectable: {
      true: "justify-center px-2",
      false: "flex items-center gap-2 px-2",
    },
  },
  defaultVariants: { selectable: false },
});

/** Label and detail badge inside a selectable row. */
export const barChartRowContentVariants = cva("flex min-w-0 items-center gap-2");

/**
 * The row label: shrinks and truncates beside its badge. Inside a button it takes the button's
 * text colour; `weight` sets the button label's weight.
 */
export const barChartRowTextVariants = cva("min-w-0 truncate", {
  variants: {
    weight: {
      inherit: "",
      semibold: "font-semibold",
    },
  },
  defaultVariants: { weight: "inherit" },
});
