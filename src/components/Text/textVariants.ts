import { cva } from "class-variance-authority";

/** Text at one of the kit's type scale steps, in one of its text tones. */
export const textVariants = cva("", {
  variants: {
    variant: {
      body: "text-base",
      "body-sm": "text-sm",
      caption: "text-xs",
      label: "text-xs uppercase tracking-[0.12em]",
      title: "text-lg",
      heading: "text-xl",
      display: "text-4xl tracking-tight",
      metric: "text-base tabular-nums",
    },
    tone: {
      default: "text-gray-900 dark:text-white",
      muted: "text-gray-500 dark:text-gray-400",
      subtle: "text-gray-500 dark:text-gray-600",
      inverse: "text-white",
      positive: "text-emerald-600 dark:text-emerald-400",
      // Errors, failed states and danger (rose).
      negative: "text-rose-600 dark:text-rose-300",
      // Trading losses, negative PnL, negative numbers and the short / sell direction (red, the `Badge` `loss` shades).
      loss: "text-red-700 dark:text-red-400",
      warning: "text-amber-600 dark:text-amber-400",
    },
    weight: {
      normal: "font-normal",
      medium: "font-medium",
      semibold: "font-semibold",
      bold: "font-bold",
    },
    align: {
      left: "text-left",
      center: "text-center",
      right: "text-right",
    },
    /** `tight`: a 16px line, for two text lines stacked inside one 36px control. */
    leading: {
      normal: "",
      tight: "leading-4",
    },
    truncate: {
      true: "truncate",
      false: "",
    },
  },
  defaultVariants: {
    variant: "body",
    tone: "default",
    weight: "normal",
    align: "left",
    leading: "normal",
    truncate: false,
  },
});
