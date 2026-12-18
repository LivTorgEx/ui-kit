import { cva } from "class-variance-authority";

export const riskGaugeVariants = cva("inline-block shrink-0", {
  variants: {
    size: {
      sm: "h-3 w-5",
      md: "h-4 w-7",
    },
  },
  defaultVariants: {
    size: "sm",
  },
});

export const riskGaugeTrackVariants = cva("text-gray-200 dark:text-gray-700");

export const riskGaugeValueVariants = cva("", {
  variants: {
    level: {
      low: "text-emerald-500 dark:text-emerald-400",
      medium: "text-amber-500 dark:text-amber-400",
      high: "text-rose-500 dark:text-rose-400",
      critical: "text-rose-600 dark:text-rose-300",
    },
  },
  defaultVariants: {
    level: "low",
  },
});
