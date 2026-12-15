import { cva } from "class-variance-authority";

const toneColors = {
  positive: "bg-emerald-500 dark:bg-emerald-400",
  warning: "bg-amber-500 dark:bg-amber-400",
  negative: "bg-rose-500 dark:bg-rose-400",
  info: "bg-sky-500 dark:bg-sky-400",
  neutral: "bg-gray-400 dark:bg-gray-500",
};

export const statusDotFrameVariants = cva("relative inline-flex shrink-0", {
  variants: {
    size: {
      sm: "h-1.5 w-1.5",
      md: "h-2 w-2",
    },
  },
  defaultVariants: {
    size: "md",
  },
});

export const statusDotVariants = cva("relative inline-flex h-full w-full rounded-full", {
  variants: {
    tone: toneColors,
  },
  defaultVariants: {
    tone: "neutral",
  },
});

export const statusDotPulseVariants = cva(
  "absolute inline-flex h-full w-full rounded-full opacity-60 motion-safe:animate-ping",
  {
    variants: {
      tone: toneColors,
    },
    defaultVariants: {
      tone: "neutral",
    },
  },
);

export const statusDotLabelVariants = cva("min-w-0 text-gray-700 dark:text-gray-200", {
  variants: {
    size: {
      sm: "text-xs",
      md: "text-sm",
    },
    hidden: {
      true: "sr-only",
      false: "",
    },
  },
  defaultVariants: {
    size: "md",
    hidden: false,
  },
});
